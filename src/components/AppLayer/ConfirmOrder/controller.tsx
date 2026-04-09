import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Platform} from 'react-native';
import {
  CommonActions,
  StackActions,
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {unwrapResult} from '@reduxjs/toolkit';
import {PaymentComplete} from '@rnw-community/react-native-payments';
import type {GiftCard} from 'api/types';
import store from 'appRedux';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getUserProfileRequest,
  postBookingConfirmRequest,
  postBookingEditRequest,
  postBookingValidateRequest,
  postVerifyGiftCardRequest,
} from 'appRedux/thunks';
import {
  getOrderedSlotsForPayload,
  resetBookingSelectionState,
  setBookingPaymentSelection,
} from 'appRedux/UserDataSlice';
import dayjs from 'dayjs';
import {
  buildApplePayPaymentDetails,
  createBookingApplePayPaymentRequest,
} from 'utils/applePayBooking';
import {getDistinctSpecialistCount} from 'utils/bookingVisitSlots';
import {addBookingToCalendarFromState} from 'utils/calendarBooking';
import {AppError} from 'utils/handler.tsx';
import i18n from 'utils/i18n';
import {errorToast} from 'utils/toasts';
import NativeCalendar from '../../../../specs/NativeCalendar.ts';

const NEW_CARD_SELECTION = '__new_card__';
const APPLE_PAY_SELECTION = '__apple_pay__';

const useConfirmOrderController = () => {
  const isEdit = useAppSelector(state => state.data.isEdit);

  const selectedServices = useAppSelector(state =>
    isEdit ? state.data.editServices : state.data.selectedServices,
  );
  const selectedSpecialist = useAppSelector(state =>
    isEdit ? state.data.editSelectedSpecialist : state.data.selectedSpecialist,
  );
  const appointmentDate = useAppSelector(state => {
    return isEdit ? state.data.editAppointmentDate : state.data.appointmentDate;
  });
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const categories = useAppSelector(state => state.data.categories ?? []);
  const serviceByCategoryMap = useAppSelector(
    state => state.data.serviceByCategoryMap ?? {},
  );
  const navigation = useNavigation<StackNavigationProp<any>>();
  const isFocused = useIsFocused();
  const dispatch = useAppDispatch();
  const location = useAppSelector(state => state.data.point);
  const textAddress = useAppSelector(state => state.data.textAddress);
  const currentOrder = useAppSelector(state => state.data.currentOrder);
  const payments = useAppSelector(state => state.data.payments ?? []);
  const bookingPaymentSelection = useAppSelector(
    state => state.data.bookingPaymentSelection,
  );
  const selectedProviderToken = bookingPaymentSelection?.providerToken ?? null;
  const selectedPaymentToken =
    bookingPaymentSelection?.selectedPaymentToken ?? null;
  const selectedPaymentLast4 =
    bookingPaymentSelection?.selectedPaymentLast4 ?? null;
  const isApplePaySelected = selectedPaymentToken === APPLE_PAY_SELECTION;

  const [commentary, setCommentary] = useState('');
  const [giftCode, setGiftCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [appliedGiftCard, setAppliedGiftCard] = useState<GiftCard | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [giftCardError, setGiftCardError] = useState<string | null>(null);
  const [validateResult, setValidateResult] = useState<{
    totalPrice?: string;
    totalDuration?: number;
    discountApplied?: string;
    remainingToPay?: string;
    transportationFee?: string;
  } | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    if (validateResult == null) return;
    console.log(
      '[confirm-order][validateResult]',
      JSON.stringify(validateResult),
    );
  }, [validateResult]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserProfileRequest());
    }, [dispatch]),
  );

  const getCategoryIdFromServices = (): number => {
    if (!selectedServices?.length) return categories[0]?.id ?? 1;
    for (const [categoryIdStr, services] of Object.entries(
      serviceByCategoryMap,
    )) {
      const serviceIds = services.map(s => s.id);
      if (selectedServices.some(s => serviceIds.includes(s.id))) {
        return Number(categoryIdStr);
      }
    }

    return categories[0]?.id ?? 1;
  };

  const resolveConfirmOrderGroupBookingContext = () => {
    const state = navigation.getState();
    const routes = state.routes;
    const isGroupBookingFlowFromStack = routes.some(
      r =>
        r.name === 'GroupBookingAdditionalServices' ||
        r.name === 'GroupBookingChooseSpecialist',
    );
    const distinctSpecialistCount = getDistinctSpecialistCount(
      selectedVisitSlots,
      selectedSpecialist,
    );
    const isGroupBookingFlow =
      isGroupBookingFlowFromStack || distinctSpecialistCount > 1;
    return {distinctSpecialistCount, isGroupBookingFlow};
  };

  const onSelectServices = () => {
    navigation.dispatch(
      StackActions.push('GroupBookingAdditionalServices', {
        fromConfirmOrder: true,
      }),
    );
  };

  const onEditSelectedServices = () => {
    const {isGroupBookingFlow, distinctSpecialistCount} =
      resolveConfirmOrderGroupBookingContext();
    // Push (do not navigate) so we do not pop back to an older AllServices in the stack,
    // which drops ConfirmOrder and often loses merged params — then Continue wrongly goes to All Masters.
    navigation.dispatch(
      StackActions.push('AllServices', {
        categoryId: getCategoryIdFromServices(),
        ...(isGroupBookingFlow
          ? {
              hideDateRow: true,
              returnToConfirmOrderAfterValidate: true,
            }
          : distinctSpecialistCount === 1
          ? {returnToConfirmOrderAfterValidate: true}
          : {}),
      }),
    );
  };

  const isMultiMasterFlow = (selectedVisitSlots?.length ?? 0) > 1 && !isEdit;
  const onSelectAnotherMaster = () => {
    const state = navigation.getState();
    const routes = state.routes;
    const isGroupBookingFlow = routes.some(
      r =>
        r.name === 'GroupBookingAdditionalServices' ||
        r.name === 'GroupBookingChooseSpecialist',
    );
    if (isGroupBookingFlow && isMultiMasterFlow) {
      navigation.navigate('GroupBookingChooseSpecialist');
      return;
    }

    navigation.navigate('AllMasters', {fromConfirmOrder: true});
  };

  const subtotal = useMemo(() => {
    if (!selectedServices?.length) return 0;
    return selectedServices.reduce(
      (sum, it) => sum + parseInt(it.price, 10),
      0,
    );
  }, [selectedServices]);

  const giftDiscount = useMemo(() => {
    if (isEdit || !appliedGiftCard || !selectedServices?.length) return 0;
    if (appliedGiftCard.valueType === 'amount') {
      const balance = appliedGiftCard.balance
        ? parseFloat(appliedGiftCard.balance)
        : 0;
      if (Number.isNaN(balance) || balance <= 0) return 0;
      return Math.min(balance, subtotal);
    }

    if (
      appliedGiftCard.valueType === 'service' &&
      appliedGiftCard.serviceId != null
    ) {
      const match = selectedServices.find(
        s => s.id === appliedGiftCard.serviceId,
      );
      return match ? parseInt(match.price, 10) : 0;
    }

    return 0;
  }, [isEdit, appliedGiftCard, selectedServices, subtotal]);

  const effectiveTotal = subtotal - giftDiscount;

  const [applePayCanPay, setApplePayCanPay] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'ios' || isEdit) {
      setApplePayCanPay(false);
      return;
    }

    const remainingToPay_ = validateResult?.remainingToPay;
    const needsPay =
      remainingToPay_ != null &&
      remainingToPay_ !== '' &&
      Number(remainingToPay_) > 0;
    if (!isFocused || !needsPay || validateResult == null) {
      setApplePayCanPay(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const details = buildApplePayPaymentDetails(validateResult, {
          localGiftDiscount: giftDiscount,
          localServicesSubtotal: subtotal,
          serviceCount: selectedServices?.length ?? 0,
        });
        const pr = createBookingApplePayPaymentRequest(details);
        const ok = await pr.canMakePayment();
        if (!cancelled) setApplePayCanPay(Boolean(ok));
      } catch {
        if (!cancelled) setApplePayCanPay(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    giftDiscount,
    isEdit,
    isFocused,
    selectedServices?.length,
    subtotal,
    validateResult,
  ]);

  const totalDurationMinutes = useMemo(() => {
    if (!selectedServices?.length) return 0;
    return selectedServices.reduce((a, s) => a + s.duration, 0);
  }, [selectedServices]);

  useEffect(() => {
    if (!isEdit || !currentOrder || !selectedServices?.length) return;
    if (!isFocused) return;
    const visitSlots = selectedVisitSlots ?? [];
    if (visitSlots.length === selectedServices.length) {
      const orderedSlots = getOrderedSlotsForPayload(visitSlots);
      if (orderedSlots.length === 0) return;
      const serviceIds = orderedSlots.map(s => s.serviceId!);
      const specialistIds = orderedSlots.map(s => s.specialistId);
      const editDate = appointmentDate?.trim();
      const appointmentDates = orderedSlots.map(s =>
        editDate != null && editDate !== ''
          ? editDate
          : s.appointmentDate?.trim()
          ? s.appointmentDate
          : '',
      );
      dispatch(
        postBookingValidateRequest({
          appointmentDates,
          serviceIds,
          specialistIds,
          appointmentId: currentOrder.id,
        }),
      ).then(result => {
        if (!mountedRef.current) return;
        if (postBookingValidateRequest.fulfilled.match(result)) {
          const payload = result.payload as {
            data?: {
              totalPrice?: string;
              totalDuration?: number;
              discountApplied?: string;
              remainingToPay?: string;
              transportationFee?: string;
            };
          };
          setValidateResult(payload.data ?? null);
        }
      });
      return;
    }

    if (!selectedSpecialist?.id || !appointmentDate) return;
    dispatch(
      postBookingValidateRequest({
        appointmentDate,
        appointmentId: currentOrder.id,
        serviceIds: selectedServices.map(s => s.id),
        specialistIds: [selectedSpecialist.id],
      }),
    ).then(result => {
      if (!mountedRef.current) return;
      if (postBookingValidateRequest.fulfilled.match(result)) {
        const payload = result.payload as {
          data?: {
            totalPrice?: string;
            totalDuration?: number;
            discountApplied?: string;
            remainingToPay?: string;
            transportationFee?: string;
          };
        };
        setValidateResult(payload.data ?? null);
      }
    });
  }, [
    isEdit,
    selectedSpecialist?.id,
    appointmentDate,
    dispatch,
    currentOrder,
    selectedServices,
    selectedVisitSlots,
    isFocused,
  ]);

  // Non-edit: run validate on mount/deps to populate validateResult (and needsPayment) so payment block and Pay button state are correct.
  useEffect(() => {
    if (isEdit) return;
    if (!isFocused) return;
    const visitSlots = selectedVisitSlots ?? [];
    const date = appointmentDate ?? '';
    let serviceIds: number[];
    let specialistIds: number[];
    let appointmentDates: string[];
    if (visitSlots.length > 0) {
      let orderedSlots = getOrderedSlotsForPayload(visitSlots);
      // Fallback: slots were created before services were selected (master first, then services),
      // so they lack serviceId. In that case, align by index with selectedServices.
      if (
        orderedSlots.length === 0 &&
        selectedServices?.length &&
        visitSlots.length === selectedServices.length
      ) {
        orderedSlots = visitSlots.map((slot, idx) => ({
          ...slot,
          serviceId: selectedServices[idx].id,
        }));
      }

      if (orderedSlots.length === 0) return;
      serviceIds = orderedSlots.map(s => s.serviceId!);
      specialistIds = orderedSlots.map(s => s.specialistId);
      const singleSlotUseGlobalDate =
        visitSlots.length === 1 && !visitSlots[0].appointmentDate?.trim();
      appointmentDates =
        singleSlotUseGlobalDate && date
          ? [date]
          : orderedSlots.map(s =>
              s.appointmentDate?.trim()
                ? s.appointmentDate
                : visitSlots.length === 1
                ? date
                : '',
            );
      appointmentDates = appointmentDates.filter(Boolean);
    } else {
      serviceIds = selectedServices?.map(it => it.id) ?? [];
      if (serviceIds.length === 0) return;
      specialistIds =
        selectedSpecialist?.id != null ? [selectedSpecialist.id] : [];
      appointmentDates = date ? [date] : [];
    }

    if (appointmentDates.length === 0) return;

    dispatch(
      postBookingValidateRequest({
        ...(appointmentDates.length > 0
          ? {appointmentDates}
          : {appointmentDate: date}),
        serviceIds,
        giftCardCode: appliedGiftCard?.code,
        specialistIds: specialistIds.length ? specialistIds : undefined,
      }),
    ).then(result => {
      if (!mountedRef.current) return;
      if (postBookingValidateRequest.fulfilled.match(result)) {
        const payload = result.payload as {
          data?: {
            totalPrice?: string;
            totalDuration?: number;
            discountApplied?: string;
            remainingToPay?: string;
            transportationFee?: string;
          };
        };
        setValidateResult(payload.data ?? null);
      }
    });
  }, [
    isEdit,
    selectedServices,
    selectedVisitSlots,
    appointmentDate,
    selectedSpecialist?.id,
    appliedGiftCard?.code,
    dispatch,
    isFocused,
  ]);

  const getEffectivePriceForService = (
    serviceId: number,
    originalPrice: string,
  ): number => {
    if (
      !appliedGiftCard?.valueType ||
      appliedGiftCard.valueType !== 'service'
    ) {
      return parseInt(originalPrice, 10);
    }

    if (appliedGiftCard.serviceId === serviceId) return 0;
    return parseInt(originalPrice, 10);
  };

  const onVerifyGiftCode = () => {
    const code = giftCode.trim();
    if (!code) return;
    setGiftCardError(null);
    setVerifyLoading(true);
    dispatch(postVerifyGiftCardRequest(code))
      .then(result => {
        if (!mountedRef.current) return;
        if (postVerifyGiftCardRequest.fulfilled.match(result)) {
          const payload = result.payload as {card: GiftCard};
          setAppliedGiftCard(payload.card);
          setGiftCardError(null);
          let specialistIds: number[] | undefined;
          let dates: string[];
          let serviceIds: number[];
          const visitSlotsForGift = selectedVisitSlots ?? [];
          if (visitSlotsForGift.length > 0) {
            const orderedSlots = getOrderedSlotsForPayload(visitSlotsForGift);
            serviceIds = orderedSlots.map(s => s.serviceId!);
            specialistIds = orderedSlots.map(s => s.specialistId);
            const singleSlotNoDate =
              visitSlotsForGift.length === 1 &&
              !visitSlotsForGift[0].appointmentDate?.trim();
            dates =
              singleSlotNoDate && appointmentDate
                ? [appointmentDate]
                : orderedSlots.map(s =>
                    s.appointmentDate?.trim()
                      ? s.appointmentDate
                      : visitSlotsForGift.length === 1
                      ? appointmentDate ?? ''
                      : '',
                  );
            dates = dates.filter(Boolean);
          } else {
            serviceIds = selectedServices?.map(s => s.id) ?? [];
            specialistIds =
              selectedSpecialist?.id != null
                ? [selectedSpecialist.id]
                : undefined;
            dates = appointmentDate ? [appointmentDate] : [];
          }

          if (
            specialistIds &&
            specialistIds.length > 0 &&
            serviceIds.length > 0 &&
            dates.length > 0
          ) {
            return dispatch(
              postBookingValidateRequest({
                serviceIds,
                specialistIds,
                appointmentDates: dates,
                giftCardCode: payload.card.code,
              }),
            ).then(validateResult_ => {
              if (!mountedRef.current) return;
              if (postBookingValidateRequest.fulfilled.match(validateResult_)) {
                const res = validateResult_.payload as {
                  data?: {
                    totalPrice?: string;
                    totalDuration?: number;
                    discountApplied?: string;
                    remainingToPay?: string;
                    transportationFee?: string;
                  };
                };
                setValidateResult(res.data ?? null);
              } else {
                setValidateResult(null);
                const err = validateResult_.payload as AppError;
                errorToast(err?.message ?? 'INVALID_GIFT_CARD_CODE');
                setAppliedGiftCard(null);
              }
            });
          }
        } else if (postVerifyGiftCardRequest.rejected.match(result)) {
          if (!mountedRef.current) return;
          const err = result.payload as AppError;
          setGiftCardError(err?.message ?? 'INVALID_GIFT_CARD_CODE');
          setAppliedGiftCard(null);
        }
      })
      .finally(() => {
        if (mountedRef.current) setVerifyLoading(false);
      });
  };

  const onRemoveGiftCard = () => {
    setAppliedGiftCard(null);
    setGiftCardError(null);
    setValidateResult(null);
  };

  const onContinuePressed = () => {
    if (loading) return;
    console.log(
      '[booking][continue] pressed',
      JSON.stringify({
        isEdit,
        selectedPaymentToken,
        selectedProviderToken,
      }),
    );
    if (isEdit === true) {
      if (!currentOrder || !selectedServices?.length) return;
      const visitSlots = selectedVisitSlots ?? [];
      let serviceIds: number[];
      let specialistIds: number[];
      let appointmentDates: string[];
      if (visitSlots.length === selectedServices.length) {
        const orderedSlots = getOrderedSlotsForPayload(visitSlots);
        if (orderedSlots.length === 0) return;
        serviceIds = orderedSlots.map(s => s.serviceId!);
        specialistIds = orderedSlots.map(s => s.specialistId);
        const editDate = appointmentDate?.trim();
        appointmentDates = orderedSlots.map(s =>
          editDate != null && editDate !== ''
            ? editDate
            : s.appointmentDate?.trim()
            ? s.appointmentDate
            : '',
        );
      } else {
        if (!selectedSpecialist || !appointmentDate) return;
        serviceIds = selectedServices.map(s => s.id);
        specialistIds = [selectedSpecialist.id];
        appointmentDates = [appointmentDate];
      }

      setLoading(true);
      console.log('[booking][edit] validate start');
      dispatch(
        postBookingValidateRequest({
          serviceIds,
          specialistIds,
          appointmentId: currentOrder.id,
          ...(appointmentDates.length === 1 && appointmentDates[0]
            ? {appointmentDate: appointmentDates[0]}
            : {appointmentDates}),
        }),
      )
        .then(unwrapResult)
        .then(async validateRes => {
          console.log(
            '[booking][edit] validate response',
            JSON.stringify(validateRes),
          );
          if (!mountedRef.current) return Promise.reject();
          setValidateResult(validateRes.data ?? null);
          const remainingToPayEdit = validateRes.data?.remainingToPay;
          const needsPaymentEdit =
            remainingToPayEdit != null &&
            remainingToPayEdit !== '' &&
            Number(remainingToPayEdit) > 0;

          const isNewCardSelected = selectedPaymentToken === NEW_CARD_SELECTION;
          if (
            needsPaymentEdit &&
            selectedProviderToken == null &&
            !isNewCardSelected
          ) {
            setPaymentError('confirmOrder:paymentSelectMethod');
            setLoading(false);
            return Promise.reject();
          }

          let paymentTokenForRequest: string | null = null;
          // Backend-driven checkout: new card goes through redirectUrl flow,
          // so we do not send paymentToken for this branch.
          setPaymentError(null);

          const data: Record<string, unknown> = {
            appointmentDates,
            serviceIds,
            specialistIds,
            address: textAddress,
          };
          if (commentary) {
            data.comment = commentary;
          }

          if (needsPaymentEdit) {
            if (
              paymentTokenForRequest != null &&
              paymentTokenForRequest !== ''
            ) {
              data.paymentToken = paymentTokenForRequest;
            } else if (selectedProviderToken != null) {
              data.providerToken = selectedProviderToken;
            }
          }

          return dispatch(
            postBookingEditRequest({data: data as any, id: currentOrder.id}),
          );
        })
        .then(unwrapResult)
        .then(async res => {
          console.log('[booking][edit] confirm response', JSON.stringify(res));
          if (!mountedRef.current) return;
          const payload = res as {
            success?: boolean;
            requires3DS?: boolean;
            redirectUrl?: string;
          };
          const redirectUrl = payload.redirectUrl;
          const hasRedirectUrl =
            redirectUrl != null &&
            typeof redirectUrl === 'string' &&
            redirectUrl !== '';

          if (hasRedirectUrl) {
            navigation.navigate('PaymentConfirmationWebView', {
              url: redirectUrl,
            });
            return;
          }

          const shouldShowNoConfirmation =
            payload.requires3DS === true || payload.success === false;

          if (shouldShowNoConfirmation) {
            navigation.navigate('PaymentConfirmationWebView', {url: ''});
            return;
          }

          try {
            let granted =
              (await NativeCalendar.checkPermission()) === 'granted';
            if (!granted) await NativeCalendar.requestPermission();
            granted = (await NativeCalendar.checkPermission()) === 'granted';
            if (granted) {
              const previousStartMs = dayjs(currentOrder.date).valueOf();
              const previousMinutes = (currentOrder.services ?? []).reduce(
                (a, s) => a + s.duration,
                0,
              );
              const previousEndMs =
                previousStartMs + previousMinutes * 60 * 1000;
              await NativeCalendar.deleteEvent(previousStartMs, previousEndMs);
              if (selectedServices?.length) {
                const title = selectedServices.map(s => s.name).join(', ');
                const newStartMs = dayjs(appointmentDate).valueOf();
                const newMinutes = selectedServices.reduce(
                  (a, s) => a + s.duration,
                  0,
                );
                const newEndMs = newStartMs + newMinutes * 60 * 1000;
                await NativeCalendar.addEvent(
                  title,
                  newStartMs,
                  newEndMs,
                  textAddress ?? undefined,
                  commentary || undefined,
                );
              }
            }
          } catch (_) {}

          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{name: 'TabStack'}],
            }),
          );
        })
        .catch((e: AppError) => {
          console.log('[booking][edit] flow error', JSON.stringify(e));
        })
        .finally(() => {
          if (mountedRef.current) setLoading(false);
        });
    } else {
      const date = appointmentDate ?? '';
      let serviceIds: number[];
      let specialistIds: number[];
      let appointmentDates: string[];
      const visitSlots = selectedVisitSlots ?? [];
      if (visitSlots.length > 0) {
        let orderedSlots = getOrderedSlotsForPayload(visitSlots);
        // Fallback: slots were created before services were selected (master first, then services),
        // so they lack serviceId. In that case, align by index with selectedServices.
        if (
          orderedSlots.length === 0 &&
          selectedServices?.length &&
          visitSlots.length === selectedServices.length
        ) {
          orderedSlots = visitSlots.map((slot, idx) => ({
            ...slot,
            serviceId: selectedServices[idx].id,
          }));
        }

        serviceIds = orderedSlots.map(s => s.serviceId!);
        specialistIds = orderedSlots.map(s => s.specialistId);
        const singleSlotUseGlobalDate =
          visitSlots.length === 1 && !visitSlots[0].appointmentDate?.trim();
        appointmentDates =
          singleSlotUseGlobalDate && date
            ? [date]
            : orderedSlots.map(s =>
                s.appointmentDate?.trim()
                  ? s.appointmentDate
                  : visitSlots.length === 1
                  ? date
                  : '',
              );
        appointmentDates = appointmentDates.filter(Boolean);
      } else {
        serviceIds = selectedServices?.map(it => it.id) ?? [];
        specialistIds =
          selectedSpecialist?.id != null ? [selectedSpecialist.id] : [];
        appointmentDates = date ? [date] : [];
      }

      if (specialistIds.length === 0 || appointmentDates.length === 0) return;

      const remainingToPay = validateResult?.remainingToPay;
      const needsPayment =
        remainingToPay != null &&
        remainingToPay !== '' &&
        Number(remainingToPay) > 0;
      const isNewCardSelected = selectedPaymentToken === NEW_CARD_SELECTION;
      const hasPaymentSelection =
        isNewCardSelected ||
        selectedProviderToken != null ||
        isApplePaySelected;
      if (needsPayment && !hasPaymentSelection) {
        setPaymentError('confirmOrder:paymentSelectMethod');
        return;
      }

      setPaymentError(null);

      setLoading(true);
      console.log('[booking] validate start');
      dispatch(
        postBookingValidateRequest({
          ...(appointmentDates.length > 0
            ? {appointmentDates}
            : {appointmentDate: date}),
          serviceIds,
          giftCardCode: appliedGiftCard?.code,
          specialistIds: specialistIds.length ? specialistIds : undefined,
        }),
      )
        .then(unwrapResult)
        .then(async validateRes => {
          console.log(
            '[booking] validate response',
            JSON.stringify(validateRes),
          );
          if (!mountedRef.current) return Promise.reject();
          setValidateResult(validateRes.data ?? null);
          const remainingToPayFromRes = validateRes.data?.remainingToPay;
          const needsPaymentFromRes =
            remainingToPayFromRes != null &&
            remainingToPayFromRes !== '' &&
            Number(remainingToPayFromRes) > 0;
          let paymentTokenForRequest: string | null = null;
          // Backend-driven checkout: new card goes through redirectUrl flow,
          // so we do not send paymentToken for this branch.

          if (needsPaymentFromRes && isApplePaySelected) {
            if (Platform.OS !== 'ios') {
              return Promise.reject();
            }

            const validatePricing = validateRes.data ?? null;
            let paymentDetails;
            try {
              paymentDetails = buildApplePayPaymentDetails(validatePricing, {
                localGiftDiscount: giftDiscount,
                localServicesSubtotal: subtotal,
                serviceCount: selectedServices?.length ?? 0,
              });
            } catch {
              return Promise.reject();
            }

            const paymentRequest =
              createBookingApplePayPaymentRequest(paymentDetails);
            const canPay = await paymentRequest.canMakePayment();
            if (!canPay) {
              errorToast(i18n.t('confirmOrder:applePayNotAvailable'));
              return Promise.reject();
            }

            let paymentResponse;
            try {
              paymentResponse = await paymentRequest.show();
            } catch {
              return Promise.reject();
            }

            const pk = paymentResponse.details.applePayToken;
            if (pk == null) {
              await paymentResponse.complete(PaymentComplete.FAIL);
              return Promise.reject();
            }

            const applePayToken = JSON.stringify(pk);
            return dispatch(
              postBookingConfirmRequest({
                applePayToken,
                appointmentDates,
                serviceIds,
                specialistIds,
                address: textAddress || '',
                comment: commentary,
                giftCardCode: appliedGiftCard?.code,
                locationCoords: location
                  ? {lat: location.latitude, lng: location.longitude}
                  : {lat: 0, lng: 0},
                paymentMethodType: 'applepay',
              }),
            ).then(async action => {
              if (postBookingConfirmRequest.fulfilled.match(action)) {
                await paymentResponse.complete(PaymentComplete.SUCCESS);
              } else {
                await paymentResponse.complete(PaymentComplete.FAIL);
              }

              return action;
            });
          }

          return dispatch(
            postBookingConfirmRequest({
              appointmentDates,
              serviceIds,
              specialistIds,
              address: textAddress || '',
              comment: commentary,
              giftCardCode: appliedGiftCard?.code,
              locationCoords: location
                ? {lat: location.latitude, lng: location.longitude}
                : {lat: 0, lng: 0},
              ...(needsPaymentFromRes && paymentTokenForRequest != null
                ? {paymentToken: paymentTokenForRequest}
                : needsPaymentFromRes && selectedProviderToken != null
                ? {providerToken: selectedProviderToken}
                : {}),
            }),
          );
        })
        .then(unwrapResult)
        .then(async res => {
          console.log('[booking] confirm response', JSON.stringify(res));
          if (!mountedRef.current) return;
          // Backend returns { success, requires3DS?, redirectUrl?, appointmentId? }
          const payload = res as {
            success?: boolean;
            requires3DS?: boolean;
            redirectUrl?: string;
            appointmentId?: number;
          };
          const redirectUrl = payload.redirectUrl;

          const hasRedirectUrl =
            redirectUrl != null &&
            typeof redirectUrl === 'string' &&
            redirectUrl !== '';

          if (hasRedirectUrl) {
            navigation.navigate('PaymentConfirmationWebView', {
              url: redirectUrl,
            });
            return;
          }

          const shouldShowNoConfirmation =
            payload.requires3DS === true || payload.success === false;

          if (shouldShowNoConfirmation) {
            navigation.navigate('PaymentConfirmationWebView', {url: ''});
            return;
          }

          addBookingToCalendarFromState(
            store.getState(),
            commentary || undefined,
          ).then(() => {
            if (!mountedRef.current) return;
            dispatch(resetBookingSelectionState());
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{name: 'TabStack'}],
              }),
            );
          });
        })
        .catch((e: AppError) => {
          console.log('[booking] flow error', JSON.stringify(e));
        })
        .finally(() => {
          if (mountedRef.current) setLoading(false);
        });
    }
  };

  const remainingToPay = validateResult?.remainingToPay;
  const needsPayment =
    remainingToPay != null &&
    remainingToPay !== '' &&
    Number(remainingToPay) > 0;

  const onSelectNewCard = useCallback(() => {
    dispatch(
      setBookingPaymentSelection({
        providerToken: null,
        selectedPaymentLast4: null,
        selectedPaymentToken: NEW_CARD_SELECTION,
      }),
    );
  }, [dispatch]);

  const onSelectSavedCard = useCallback(
    (providerToken: string) => {
      dispatch(
        setBookingPaymentSelection({
          providerToken,
          selectedPaymentLast4: null,
          selectedPaymentToken: null,
        }),
      );
    },
    [dispatch],
  );

  const onSelectApplePay = useCallback(() => {
    dispatch(
      setBookingPaymentSelection({
        providerToken: null,
        selectedPaymentLast4: null,
        selectedPaymentToken: APPLE_PAY_SELECTION,
      }),
    );
  }, [dispatch]);

  return {
    applePayCanPay,
    appliedGiftCard,
    appointmentDate,
    commentary,
    effectiveTotal,
    getEffectivePriceForService,
    giftCardError,
    giftCode,
    giftDiscount,
    isApplePaySelected,
    isEdit,
    isMultiMasterFlow,
    loading,
    needsPayment,
    onContinuePressed,
    onEditSelectedServices,
    onRemoveGiftCard,
    onSelectAnotherMaster,
    onSelectApplePay,
    onSelectNewCard,
    onSelectSavedCard,
    onSelectServices,
    onVerifyGiftCode,
    paymentError,
    payments,
    selectedPaymentLast4,
    selectedPaymentToken,
    selectedProviderToken,
    selectedServices,
    selectedSpecialist,
    selectedVisitSlots,
    setCommentary,
    setGiftCode,
    setLoading,
    subtotal,
    totalDurationMinutes,
    validateResult,
    verifyLoading,
    isNewCardSelected: selectedPaymentToken === NEW_CARD_SELECTION,
  };
};

export default useConfirmOrderController;
