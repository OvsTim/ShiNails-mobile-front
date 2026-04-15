import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Platform} from 'react-native';
import {
  CommonActions,
  StackActions,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {unwrapResult} from '@reduxjs/toolkit';
import {PaymentComplete} from '@rnw-community/react-native-payments';
import type {GiftCard, Payment} from 'api/types';
import store from 'appRedux';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  postBookingConfirmRequest,
  postBookingEditRequest,
  postBookingEditPrepareTicketRequest,
  postBookingRepeatRequest,
  postBookingValidateRequest,
  postVerifyGiftCardRequest,
} from 'appRedux/thunks';
import {
  getOrderedSlotsForPayload,
  resetBookingSelectionState,
  setBookingPaymentSelection,
} from 'appRedux/UserDataSlice';
import dayjs from 'dayjs';
import {allServicesClearEditFlowParams} from 'navigation/paramList';
import {
  buildApplePayPaymentDetails,
  createBookingApplePayPaymentRequest,
} from 'utils/applePayBooking';
import {
  buildBookingPayloadSelection,
  getDistinctSpecialistCount,
  resolveBookingPayloadSelectionWithFallback,
} from 'utils/bookingVisitSlots';
import {addBookingToCalendarFromState} from 'utils/calendarBooking';
import {
  buildGooglePayPaymentData,
  createBookingGooglePayPaymentRequest,
} from 'utils/googlePayBooking';
import {AppError} from 'utils/handler.tsx';
import i18n from 'utils/i18n';
import {errorToast} from 'utils/toasts';
import NativeCalendar from '../../../../specs/NativeCalendar.ts';

const NEW_CARD_SELECTION = '__new_card__';
const APPLE_PAY_SELECTION = '__apple_pay__';
const GOOGLE_PAY_SELECTION = '__google_pay__';

/** `bookingPaymentSelection.providerToken` holds gateway token or `String(savedMethod.id)` for profile cards. */
const findSavedPaymentMethodBySelectionKey = (
  token: string | null,
  list: Payment[],
): Payment | undefined =>
  token != null ? list.find(p => String(p.id) === token) : undefined;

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
  const bookingEnteredViaReserveTab =
    useAppSelector(state => state.data.bookingEnteredViaReserveTab) === true;
  const repeatSourceBookingId = useAppSelector(
    state => state.data.repeatSourceBookingId ?? null,
  );
  const isRepeatBooking = repeatSourceBookingId != null;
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
  const isGooglePaySelected = selectedPaymentToken === GOOGLE_PAY_SELECTION;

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
    if (!isEdit || !isFocused || !currentOrder?.id) {
      return;
    }

    const payloadSelection = resolveBookingPayloadSelectionWithFallback({
      appointmentDate,
      selectedSpecialist,
      services: selectedServices,
      slots: selectedVisitSlots,
    });
    if (!payloadSelection) {
      setValidateResult(null);
      return;
    }

    const orderedSlots = getOrderedSlotsForPayload(selectedVisitSlots ?? []);
    const pairs =
      orderedSlots.length > 0
        ? orderedSlots.map(slot => ({
            masterId: Number(slot.specialistId),
            serviceId: Number(slot.serviceId),
          }))
        : payloadSelection.serviceIds.map((serviceId, i) => ({
            masterId: Number(payloadSelection.specialistIds[i]),
            serviceId: Number(serviceId),
          }));
    const effectiveDate =
      appointmentDate ?? payloadSelection.appointmentDates[0];
    if (!effectiveDate) {
      setValidateResult(null);
      return;
    }

    let cancelled = false;
    dispatch(
      postBookingEditPrepareTicketRequest({
        pairs,
        bookingId: currentOrder.id,
        date: effectiveDate,
      }),
    )
      .then(unwrapResult)
      .then(response => {
        if (cancelled || !mountedRef.current) return;
        const data = response.data;
        if (!data) {
          setValidateResult(null);
          return;
        }

        setValidateResult({
          remainingToPay: String(data.priceForPayment ?? 0),
          totalDuration: data.duration,
          totalPrice: String(data.totalPrice ?? 0),
        });
      })
      .catch(() => {
        if (cancelled || !mountedRef.current) return;
        setValidateResult(null);
      });

    return () => {
      cancelled = true;
    };
  }, [
    appointmentDate,
    currentOrder?.id,
    dispatch,
    isEdit,
    isFocused,
    selectedServices,
    selectedSpecialist,
    selectedVisitSlots,
  ]);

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
    if (isRepeatBooking) {
      return;
    }

    if (!bookingEnteredViaReserveTab) {
      return;
    }

    navigation.dispatch(
      StackActions.push('GroupBookingAdditionalServices', {
        fromConfirmOrder: true,
      }),
    );
  };

  const onEditSelectedServices = () => {
    if (isRepeatBooking) {
      return;
    }

    const {isGroupBookingFlow, distinctSpecialistCount} =
      resolveConfirmOrderGroupBookingContext();
    const isGroupBookingFlowForReserve =
      bookingEnteredViaReserveTab && isGroupBookingFlow;
    // Push (do not navigate) so we do not pop back to an older AllServices in the stack,
    // which drops ConfirmOrder and often loses merged params — then Continue wrongly goes to All Masters.
    navigation.dispatch(
      StackActions.push('AllServices', {
        ...allServicesClearEditFlowParams,
        categoryId: getCategoryIdFromServices(),
        ...(isGroupBookingFlowForReserve
          ? {
              groupBookingEditFromConfirm: true,
              returnToConfirmOrderAfterValidate: true,
            }
          : distinctSpecialistCount === 1
          ? {returnToConfirmOrderAfterValidate: true}
          : {}),
      }),
    );
  };

  const onSelectAnotherMaster = () => {
    if (isRepeatBooking) {
      return;
    }

    const state = navigation.getState();
    const routes = state.routes;
    const isGroupBookingFlow = routes.some(
      r =>
        r.name === 'GroupBookingAdditionalServices' ||
        r.name === 'GroupBookingChooseSpecialist',
    );
    if (bookingEnteredViaReserveTab && isGroupBookingFlow) {
      navigation.navigate('GroupBookingChooseSpecialist', {
        fromConfirmOrder: true,
        ...(appliedGiftCard?.code != null && appliedGiftCard.code !== ''
          ? {giftCardCode: appliedGiftCard.code}
          : {}),
      });
      return;
    }

    navigation.navigate('AllMasters', {
      fromConfirmOrder: true,
      ...(appliedGiftCard?.code != null && appliedGiftCard.code !== ''
        ? {giftCardCode: appliedGiftCard.code}
        : {}),
    });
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
  const [googlePayCanPay, setGooglePayCanPay] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') {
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

  useEffect(() => {
    if (Platform.OS !== 'android') {
      setGooglePayCanPay(false);
      return;
    }

    const remainingToPay_ = validateResult?.remainingToPay;
    const needsPay =
      remainingToPay_ != null &&
      remainingToPay_ !== '' &&
      Number(remainingToPay_) > 0;
    if (!isFocused || !needsPay || validateResult == null) {
      setGooglePayCanPay(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const paymentData = buildGooglePayPaymentData(validateResult);
        const pr = createBookingGooglePayPaymentRequest(paymentData);
        const ok = await pr.canMakePayment();
        if (!cancelled) setGooglePayCanPay(Boolean(ok));
      } catch {
        if (!cancelled) setGooglePayCanPay(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isFocused, validateResult]);

  const totalDurationMinutes = useMemo(() => {
    if (!selectedServices?.length) return 0;
    return selectedServices.reduce((a, s) => a + s.duration, 0);
  }, [selectedServices]);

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
    dispatch(
      postVerifyGiftCardRequest({
        code,
        serviceIds: (selectedServices ?? []).map(s => s.id),
      }),
    )
      .then(result => {
        if (!mountedRef.current) return;
        if (postVerifyGiftCardRequest.fulfilled.match(result)) {
          const payload = result.payload as {card: GiftCard};
          setAppliedGiftCard(payload.card);
          setGiftCardError(null);
          const payloadSelection = buildBookingPayloadSelection({
            appointmentDate,
            selectedSpecialist,
            services: selectedServices,
            slots: selectedVisitSlots,
          });
          if (payloadSelection) {
            return dispatch(
              postBookingValidateRequest({
                appointmentDates: payloadSelection.appointmentDates,
                giftCardCode: payload.card.code,
                serviceIds: payloadSelection.serviceIds,
                specialistIds: payloadSelection.specialistIds,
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

  const onContinuePressed = async () => {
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
      const payloadSelection = buildBookingPayloadSelection({
        appointmentDate,
        selectedSpecialist,
        services: selectedServices,
        slots: selectedVisitSlots,
      });
      if (!payloadSelection) return;
      const {serviceIds, specialistIds, appointmentDates} = payloadSelection;

      setLoading(true);
      const remainingToPayEdit =
        validateResult?.remainingToPay != null
          ? Number(validateResult.remainingToPay)
          : 0;
      const needsPaymentEdit = Number(remainingToPayEdit) > 0;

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

      const savedPaymentMethodIdForEdit = (() => {
        if (selectedProviderToken == null) {
          return undefined;
        }

        return findSavedPaymentMethodBySelectionKey(
          selectedProviderToken,
          payments,
        )?.id;
      })();

      const data: Record<string, unknown> = {
        appointmentDates,
        serviceIds,
        specialistIds,
        address: textAddress,
        locationCoords: location
          ? {lat: location.latitude, lng: location.longitude}
          : {lat: 0, lng: 0},
        ...(savedPaymentMethodIdForEdit != null
          ? {savedPaymentMethodId: savedPaymentMethodIdForEdit}
          : {}),
      };
      if (commentary) {
        data.comment = commentary;
      }

      if (needsPaymentEdit) {
        if (
          (isApplePaySelected || isGooglePaySelected) &&
          selectedProviderToken == null
        ) {
          let walletToken: string | null = null;
          if (isApplePaySelected) {
            if (Platform.OS !== 'ios') {
              setLoading(false);
              return Promise.reject();
            }

            try {
              const details = buildApplePayPaymentDetails(validateResult, {
                localGiftDiscount: giftDiscount,
                localServicesSubtotal: subtotal,
                serviceCount: selectedServices?.length ?? 0,
              });
              const paymentRequest =
                createBookingApplePayPaymentRequest(details);
              const canPay = await paymentRequest.canMakePayment();
              if (!canPay) {
                errorToast(i18n.t('confirmOrder:applePayNotAvailable'));
                setLoading(false);
                return Promise.reject();
              }

              const paymentResponse = await paymentRequest.show();
              const pk = paymentResponse.details.applePayToken;
              if (pk == null) {
                await paymentResponse.complete(PaymentComplete.FAIL);
                setLoading(false);
                return Promise.reject();
              }

              walletToken = JSON.stringify(pk);
              if (walletToken.trim() === '') {
                await paymentResponse.complete(PaymentComplete.FAIL);
                setLoading(false);
                return Promise.reject();
              }

              await paymentResponse.complete(PaymentComplete.SUCCESS);
            } catch {
              setLoading(false);
              return Promise.reject();
            }
          } else if (isGooglePaySelected) {
            if (Platform.OS !== 'android') {
              setLoading(false);
              return Promise.reject();
            }

            try {
              const paymentData = buildGooglePayPaymentData(validateResult);
              const paymentRequest =
                createBookingGooglePayPaymentRequest(paymentData);
              const canPay = await paymentRequest.canMakePayment();
              if (!canPay) {
                errorToast(i18n.t('confirmOrder:googlePayNotAvailable'));
                setLoading(false);
                return Promise.reject();
              }

              const paymentResponse: unknown = await paymentRequest.show();
              if (paymentResponse == null) {
                setLoading(false);
                return Promise.reject();
              }

              walletToken =
                typeof paymentResponse === 'string'
                  ? paymentResponse
                  : JSON.stringify(paymentResponse);
              if (walletToken.trim() === '') {
                setLoading(false);
                return Promise.reject();
              }
            } catch {
              setLoading(false);
              return Promise.reject();
            }
          }

          if (walletToken == null || walletToken.trim() === '') {
            setLoading(false);
            return Promise.reject();
          }

          data.walletToken = walletToken;
          data.paymentMethod = isApplePaySelected ? 'APPLE_PAY' : 'GOOGLE_PAY';
        }

        if (paymentTokenForRequest != null && paymentTokenForRequest !== '') {
          data.paymentToken = paymentTokenForRequest;
        } else if (
          selectedProviderToken != null &&
          findSavedPaymentMethodBySelectionKey(
            selectedProviderToken,
            payments,
          ) == null
        ) {
          data.providerToken = selectedProviderToken;
        }
      }

      dispatch(postBookingEditRequest({data: data as any, id: currentOrder.id}))
        .then(unwrapResult)
        .then(async res => {
          console.log('[booking][edit] confirm response', JSON.stringify(res));
          if (!mountedRef.current) return;
          const payload = res as {
            success?: boolean;
            requires3DS?: boolean;
            redirectUrl?: string;
            paymentURL?: string;
            payment_status?: 'pending' | 'paid' | 'failed' | null;
            internalInvoiceId?: number | null;
          };
          const redirectUrl = payload.paymentURL ?? payload.redirectUrl;
          const hasRedirectUrl =
            redirectUrl != null &&
            typeof redirectUrl === 'string' &&
            redirectUrl !== '';

          if (payload.payment_status === 'paid') {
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
                await NativeCalendar.deleteEvent(
                  previousStartMs,
                  previousEndMs,
                );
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
            return;
          }

          if (
            payload.payment_status === 'pending' &&
            hasRedirectUrl &&
            payload.internalInvoiceId != null
          ) {
            navigation.navigate('PaymentConfirmationWebView', {
              internalInvoiceId: payload.internalInvoiceId,
              url: redirectUrl,
            });
            return;
          }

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

          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{name: 'TabStack'}],
            }),
          );
        })
        .catch((e: AppError) => {
          console.log('[booking][edit] flow error', JSON.stringify(e));
          if (!mountedRef.current) return;
          errorToast(e?.message ?? 'COMMON:unknownError');
        })
        .finally(() => {
          if (mountedRef.current) setLoading(false);
        });
    } else {
      let payloadSelection: ReturnType<typeof buildBookingPayloadSelection> =
        null;
      try {
        payloadSelection = buildBookingPayloadSelection({
          appointmentDate,
          selectedSpecialist,
          services: selectedServices,
          slots: selectedVisitSlots,
        });
      } catch (e) {
        console.log(
          '[booking][confirm] payloadSelection error',
          JSON.stringify(e),
        );
        errorToast('COMMON:unknownError');
        return;
      }

      if (!payloadSelection) {
        console.log(
          '[booking][confirm] payloadSelection missing',
          JSON.stringify({
            appointmentDate,
            selectedServicesCount: selectedServices?.length ?? 0,
            selectedSpecialistId: selectedSpecialist?.id ?? null,
            selectedVisitSlotsCount: selectedVisitSlots?.length ?? 0,
          }),
        );
        errorToast('COMMON:unknownError');
        return;
      }

      const {serviceIds, specialistIds, appointmentDates} = payloadSelection;

      const savedPaymentMethodIdForOrder = findSavedPaymentMethodBySelectionKey(
        selectedProviderToken,
        payments,
      )?.id;

      const remainingToPay = validateResult?.remainingToPay;
      const needsPayment =
        remainingToPay != null &&
        remainingToPay !== '' &&
        Number(remainingToPay) > 0;
      if (needsPayment && !hasPaymentSelection) {
        setPaymentError('confirmOrder:paymentSelectMethod');
        return;
      }

      setPaymentError(null);

      setLoading(true);
      console.log(
        '[booking][confirm] start',
        JSON.stringify({
          hasPaymentSelection,
          isApplePaySelected,
          isGooglePaySelected,
          selectedPaymentToken,
          selectedProviderToken,
          giftCardCode: appliedGiftCard?.code ?? null,
          hasSavedPaymentMethod: savedPaymentMethodIdForOrder != null,
        }),
      );
      const pricingForPayment = validateResult ?? {
        discountApplied: String(giftDiscount),
        remainingToPay: String(Math.max(effectiveTotal, 0)),
        totalDuration: totalDurationMinutes,
        totalPrice: String(Math.max(effectiveTotal, 0)),
        transportationFee: '0',
      };
      const remainingToPayFromRes =
        pricingForPayment.remainingToPay != null
          ? Number(pricingForPayment.remainingToPay)
          : Math.max(effectiveTotal, 0);
      const needsPaymentFromRes = Number(remainingToPayFromRes) > 0;
      console.log(
        '[booking][confirm] pricing',
        JSON.stringify({
          needsPaymentFromRes,
          remainingToPayFromRes,
          validateResult: pricingForPayment,
        }),
      );
      let paymentTokenForRequest: string | null = null;
      // Backend-driven checkout: new card goes through redirectUrl flow,
      // so we do not send paymentToken for this branch.
      const createOrderDispatch = (params: {
        address: string;
        appointmentDates: string[];
        comment: string;
        giftCardCode?: string;
        locationCoords: {lat: number; lng: number};
        paymentMethod?: 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY';
        paymentMethodType?: string;
        paymentToken?: string;
        providerToken?: string;
        savedPaymentMethodId?: number | null;
        serviceIds: number[];
        specialistIds: number[];
        walletToken?: string;
      }) => {
        if (
          isRepeatBooking &&
          repeatSourceBookingId != null &&
          params.appointmentDates.length > 0
        ) {
          return dispatch(
            postBookingRepeatRequest({
              address: {
                lat: params.locationCoords.lat,
                lng: params.locationCoords.lng,
                name: params.address,
              },
              comment: params.comment,
              date: params.appointmentDates[0]!,
              giftcardCode: params.giftCardCode,
              paymentMethod: params.paymentMethod ?? 'CARD',
              paymentToken: params.paymentToken,
              providerToken: params.providerToken,
              savedPaymentMethod: params.savedPaymentMethodId,
              sourceBookingId: repeatSourceBookingId,
              walletToken: params.walletToken,
            }),
          );
        }

        return dispatch(postBookingConfirmRequest(params));
      };

      if (needsPaymentFromRes && isApplePaySelected) {
        if (Platform.OS !== 'ios') {
          return Promise.reject();
        }

        const validatePricing = pricingForPayment;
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

        const walletToken = JSON.stringify(pk);
        if (walletToken.trim() === '') {
          await paymentResponse.complete(PaymentComplete.FAIL);
          return Promise.reject();
        }

        return createOrderDispatch({
          appointmentDates,
          serviceIds,
          specialistIds,
          walletToken,
          address: textAddress || '',
          comment: commentary,
          giftCardCode: appliedGiftCard?.code,
          locationCoords: location
            ? {lat: location.latitude, lng: location.longitude}
            : {lat: 0, lng: 0},
          paymentMethod: 'APPLE_PAY',
          savedPaymentMethodId: savedPaymentMethodIdForOrder,
        }).then(async action => {
          if (
            postBookingConfirmRequest.fulfilled.match(action) ||
            postBookingRepeatRequest.fulfilled.match(action)
          ) {
            await paymentResponse.complete(PaymentComplete.SUCCESS);
          } else {
            await paymentResponse.complete(PaymentComplete.FAIL);
          }

          return action;
        });
      }

      if (needsPaymentFromRes && isGooglePaySelected) {
        if (Platform.OS !== 'android') {
          return Promise.reject();
        }

        const validatePricing = pricingForPayment;
        let paymentData: Record<string, unknown>;
        try {
          paymentData = buildGooglePayPaymentData(validatePricing);
        } catch {
          return Promise.reject();
        }

        const paymentRequest =
          createBookingGooglePayPaymentRequest(paymentData);
        const canPay = await paymentRequest.canMakePayment();
        if (!canPay) {
          errorToast(i18n.t('confirmOrder:googlePayNotAvailable'));
          return Promise.reject();
        }

        let paymentResponse: any;
        try {
          paymentResponse = await paymentRequest.show();
        } catch {
          return Promise.reject();
        }

        if (paymentResponse == null) {
          return Promise.reject();
        }

        const walletToken =
          typeof paymentResponse === 'string'
            ? paymentResponse
            : JSON.stringify(paymentResponse);
        if (walletToken.trim() === '') {
          return Promise.reject();
        }

        return createOrderDispatch({
          appointmentDates,
          serviceIds,
          specialistIds,
          walletToken,
          address: textAddress || '',
          comment: commentary,
          giftCardCode: appliedGiftCard?.code,
          locationCoords: location
            ? {lat: location.latitude, lng: location.longitude}
            : {lat: 0, lng: 0},
          paymentMethod: 'GOOGLE_PAY',
          paymentMethodType: 'googlepay',
          savedPaymentMethodId: savedPaymentMethodIdForOrder,
        });
      }

      const confirmPayload = {
        appointmentDates,
        serviceIds,
        specialistIds,
        address: textAddress || '',
        comment: commentary,
        giftCardCode: appliedGiftCard?.code,
        locationCoords: location
          ? {lat: location.latitude, lng: location.longitude}
          : {lat: 0, lng: 0},
        savedPaymentMethodId: savedPaymentMethodIdForOrder,
        ...(needsPaymentFromRes && paymentTokenForRequest != null
          ? {paymentToken: paymentTokenForRequest}
          : needsPaymentFromRes &&
            selectedProviderToken != null &&
            findSavedPaymentMethodBySelectionKey(
              selectedProviderToken,
              payments,
            ) == null
          ? {providerToken: selectedProviderToken}
          : {}),
      };
      console.log(
        '[booking][confirm] payload',
        JSON.stringify({
          ...confirmPayload,
          comment: confirmPayload.comment ? '[present]' : '',
        }),
      );

      createOrderDispatch(confirmPayload)
        .then(action => {
          console.log(
            '[booking][confirm] action',
            JSON.stringify({
              error: action.error,
              hasPayload: action.payload != null,
              type: action.type,
            }),
          );
          return unwrapResult(action);
        })
        .then(async res => {
          console.log('[booking] confirm response', JSON.stringify(res));
          if (!mountedRef.current) return;
          // Backend returns { success, requires3DS?, redirectUrl?, appointmentId? }
          const payload = res as {
            success?: boolean;
            requires3DS?: boolean;
            redirectUrl?: string;
            paymentURL?: string;
            payment_status?: 'pending' | 'paid' | 'failed' | null;
            internalInvoiceId?: number | null;
            appointmentId?: number;
          };
          const redirectUrl = payload.paymentURL ?? payload.redirectUrl;

          const hasRedirectUrl =
            redirectUrl != null &&
            typeof redirectUrl === 'string' &&
            redirectUrl !== '';

          if (payload.payment_status === 'paid') {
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
            return;
          }

          if (
            payload.payment_status === 'pending' &&
            hasRedirectUrl &&
            payload.internalInvoiceId != null
          ) {
            navigation.navigate('PaymentConfirmationWebView', {
              internalInvoiceId: payload.internalInvoiceId,
              url: redirectUrl,
            });
            return;
          }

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
          if (!mountedRef.current) return;
          errorToast(e?.message ?? 'COMMON:unknownError');
        })
        .finally(() => {
          if (mountedRef.current) setLoading(false);
        });
    }
  };

  const remainingToPay = validateResult?.remainingToPay;
  const needsPayment = isEdit
    ? remainingToPay != null
      ? Number(remainingToPay) > 0
      : false
    : remainingToPay != null
    ? Number(remainingToPay) > 0
    : Math.max(effectiveTotal, 0) > 0;
  const hasPaymentSelection =
    selectedPaymentToken === NEW_CARD_SELECTION ||
    selectedProviderToken != null ||
    isApplePaySelected ||
    isGooglePaySelected;
  const canSubmitOrder = !needsPayment || hasPaymentSelection;

  useEffect(() => {
    if (!needsPayment || hasPaymentSelection) {
      setPaymentError(null);
    }
  }, [needsPayment, hasPaymentSelection]);

  const onPayNowPress = useCallback(() => {
    console.log(
      '[booking][pay-now] tap',
      JSON.stringify({
        canSubmitOrder,
        needsPayment,
        selectedPaymentToken,
        selectedProviderToken,
      }),
    );
    if (!canSubmitOrder) {
      setPaymentError('confirmOrder:paymentSelectMethod');
      return;
    }

    onContinuePressed().catch(() => {});
  }, [
    canSubmitOrder,
    needsPayment,
    onContinuePressed,
    selectedPaymentToken,
    selectedProviderToken,
  ]);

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

  const onSelectGooglePay = useCallback(() => {
    dispatch(
      setBookingPaymentSelection({
        providerToken: null,
        selectedPaymentLast4: null,
        selectedPaymentToken: GOOGLE_PAY_SELECTION,
      }),
    );
  }, [dispatch]);

  return {
    applePayCanPay,
    appliedGiftCard,
    appointmentDate,
    bookingEnteredViaReserveTab,
    canSubmitOrder,
    commentary,
    effectiveTotal,
    getEffectivePriceForService,
    giftCardError,
    giftCode,
    giftDiscount,
    googlePayCanPay,
    isApplePaySelected,
    isEdit,
    isGooglePaySelected,
    isRepeatBooking,
    loading,
    needsPayment,
    onContinuePressed,
    onEditSelectedServices,
    onPayNowPress,
    onRemoveGiftCard,
    onSelectAnotherMaster,
    onSelectApplePay,
    onSelectGooglePay,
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
