import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  CommonActions,
  StackActions,
  useFocusEffect,
  useNavigation,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {unwrapResult} from '@reduxjs/toolkit';
import type {GiftCard} from 'api/types';
import type {RootStackParamList} from 'navigation/paramList';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getUserProfileRequest,
  postBookingConfirmRequest,
  postBookingEditRequest,
  postBookingValidateRequest,
  postVerifyGiftCardRequest,
} from 'appRedux/thunks';
import dayjs from 'dayjs';
import {AppError} from 'utils/handler.tsx';
import NativeCalendar from '../../../../specs/NativeCalendar.ts';

type Route = RouteProp<RootStackParamList, 'ConfirmOrder'>;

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
  const dispatch = useAppDispatch();
  const route = useRoute<Route>();
  const location = useAppSelector(state => state.data.point);
  const textAddress = useAppSelector(state => state.data.textAddress);
  const currentOrder = useAppSelector(state => state.data.currentOrder);
  const payments = useAppSelector(state => state.data.payments ?? []);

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
  } | null>(null);
  const [selectedPaymentToken, setSelectedPaymentToken] = useState<
    string | null
  >(null);
  const [selectedPaymentLast4, setSelectedPaymentLast4] = useState<
    string | null
  >(null);
  const [savedPaymentMethodId, setSavedPaymentMethodId] = useState<
    number | null
  >(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserProfileRequest());
      const token = route.params?.paymentToken;
      const last4 = route.params?.paymentLast4;
      if (token != null && token !== '') {
        setSelectedPaymentToken(token);
        setSavedPaymentMethodId(null);
        if (last4 != null) setSelectedPaymentLast4(last4);
        navigation.setParams({
          paymentToken: undefined,
          paymentLast4: undefined,
        });
      }
    }, [dispatch, navigation, route.params?.paymentToken, route.params?.paymentLast4]),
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

  const onSelectServices = () => {
    const state = navigation.getState();
    const routes = state.routes;
    const isGroupBookingFlow = routes.some(
      r =>
        r.name === 'GroupBookingAdditionalServices' ||
        r.name === 'GroupBookingChooseSpecialist',
    );
    if (isGroupBookingFlow) {
      navigation.navigate('GroupBookingAdditionalServices');
      return;
    }
    const allServicesIndex = routes.findIndex(r => r.name === 'AllServices');
    if (allServicesIndex >= 0) {
      const popCount = state.index - allServicesIndex;
      if (popCount > 0) {
        navigation.dispatch(StackActions.pop(popCount));
      }
    } else {
      navigation.navigate('AllServices', {
        categoryId: getCategoryIdFromServices(),
      });
    }
  };

  const isMultiMasterFlow = !isEdit && (selectedVisitSlots?.length ?? 0) > 1;
  const displaySlots =
    !isEdit && (selectedVisitSlots?.length ?? 0) > 0
      ? selectedVisitSlots ?? []
      : null;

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

    const allServicesIndex = routes.findIndex(r => r.name === 'AllServices');
    const allMastersIndex = routes.findIndex(r => r.name === 'AllMasters');
    if (allMastersIndex >= 0) {
      const popCount = state.index - allMastersIndex;
      if (popCount > 0) {
        navigation.dispatch(StackActions.pop(popCount));
      }
    } else if (allServicesIndex >= 0) {
      const popCount = state.index - allServicesIndex;
      if (popCount > 0) {
        navigation.dispatch(StackActions.pop(popCount));
      }

      navigation.navigate('AllMasters');
    } else {
      const categoryId = getCategoryIdFromServices();
      navigation.navigate('AllServices', {categoryId});
      navigation.navigate('AllMasters');
    }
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

  const totalDurationMinutes = useMemo(() => {
    if (!selectedServices?.length) return 0;
    return selectedServices.reduce((a, s) => a + s.duration, 0);
  }, [selectedServices]);

  useEffect(() => {
    if (
      !isEdit ||
      !currentOrder ||
      !selectedSpecialist?.id ||
      !selectedServices?.length ||
      !appointmentDate
    ) {
      return;
    }

    dispatch(
      postBookingValidateRequest({
        appointmentDate,
        appointmentId: currentOrder.id,
        serviceIds: selectedServices.map(s => s.id),
        specialistIds: [selectedSpecialist.id],
      }),
    ).then(result => {
      if (postBookingValidateRequest.fulfilled.match(result)) {
        const payload = result.payload as {
          data?: {
            totalPrice?: string;
            totalDuration?: number;
            discountApplied?: string;
            remainingToPay?: string;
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
  ]);

  useEffect(() => {
    if (isEdit) return;
    const serviceIds = selectedServices?.map(it => it.id) ?? [];
    if (serviceIds.length === 0) return;
    let specialistIds: number[];
    let appointmentDates: string[];
    const visitSlots = selectedVisitSlots ?? [];
    const date = appointmentDate ?? '';
    if (visitSlots.length > 0) {
      const slotsBySpecialistId = [...visitSlots].sort(
        (a, b) => a.specialistId - b.specialistId,
      );
      specialistIds = slotsBySpecialistId.map(s => s.specialistId);
      const singleSlotUseGlobalDate =
        visitSlots.length === 1 && !(visitSlots[0].appointmentDate?.trim());
      appointmentDates = singleSlotUseGlobalDate && date
        ? [date]
        : slotsBySpecialistId.map(s =>
            s.appointmentDate?.trim()
              ? s.appointmentDate
              : visitSlots.length === 1
              ? date
              : '',
          );
      appointmentDates = appointmentDates.filter(Boolean);
    } else {
      specialistIds =
        selectedSpecialist?.id != null ? [selectedSpecialist.id] : [];
      appointmentDates = date ? [date] : [];
    }
    if (specialistIds.length === 0 || appointmentDates.length === 0) return;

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
      if (postBookingValidateRequest.fulfilled.match(result)) {
        const payload = result.payload as {
          data?: {
            totalPrice?: string;
            totalDuration?: number;
            discountApplied?: string;
            remainingToPay?: string;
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
        if (postVerifyGiftCardRequest.fulfilled.match(result)) {
          const payload = result.payload as {card: GiftCard};
          setAppliedGiftCard(payload.card);
          setGiftCardError(null);
          let specialistIds: number[] | undefined;
          let dates: string[];
          const visitSlotsForGift = selectedVisitSlots ?? [];
          if (visitSlotsForGift.length > 0) {
            const slotsBySpecialistId = [...visitSlotsForGift].sort(
              (a, b) => a.specialistId - b.specialistId,
            );
            specialistIds = slotsBySpecialistId.map(s => s.specialistId);
            const singleSlotNoDate =
              visitSlotsForGift.length === 1 &&
              !(visitSlotsForGift[0].appointmentDate?.trim());
            dates = singleSlotNoDate && appointmentDate
              ? [appointmentDate]
              : slotsBySpecialistId.map(s =>
                  s.appointmentDate?.trim()
                    ? s.appointmentDate
                    : visitSlotsForGift.length === 1
                    ? appointmentDate ?? ''
                    : '',
                );
            dates = dates.filter(Boolean);
          } else {
            specialistIds =
              selectedSpecialist?.id != null
                ? [selectedSpecialist.id]
                : undefined;
            dates = appointmentDate ? [appointmentDate] : [];
          }

          const serviceIds = selectedServices?.map(s => s.id) ?? [];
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
              if (postBookingValidateRequest.fulfilled.match(validateResult_)) {
                const res = validateResult_.payload as {
                  data?: {
                    totalPrice?: string;
                    totalDuration?: number;
                    discountApplied?: string;
                    remainingToPay?: string;
                  };
                };
                setValidateResult(res.data ?? null);
              } else {
                setValidateResult(null);
              }
            });
          }
        } else if (postVerifyGiftCardRequest.rejected.match(result)) {
          const err = result.payload as AppError;
          setGiftCardError(err?.message ?? 'INVALID_GIFT_CARD_CODE');
          setAppliedGiftCard(null);
        }
      })
      .finally(() => setVerifyLoading(false));
  };

  const onRemoveGiftCard = () => {
    setAppliedGiftCard(null);
    setGiftCardError(null);
    setValidateResult(null);
  };

  const onContinuePressed = () => {
    if (loading) return;
    if (isEdit === true) {
      if (
        !currentOrder ||
        !selectedSpecialist ||
        !selectedServices?.length ||
        !appointmentDate
      ) {
        return;
      }

      setLoading(true);
      const specialistId = selectedSpecialist.id;
      const serviceIds = selectedServices.map(s => s.id);
      const date = appointmentDate;

      dispatch(
        postBookingValidateRequest({
          serviceIds,
          appointmentDate: date,
          appointmentId: currentOrder.id,
          specialistIds: [specialistId],
        }),
      )
        .then(unwrapResult)
        .then(validateRes => {
          setValidateResult(validateRes.data ?? null);
          const data: any = {
            serviceIds,
            specialistId,
            address: textAddress,
            appointmentDate: date,
          };
          if (commentary) {
            data.comment = commentary;
          }

          return dispatch(postBookingEditRequest({data, id: currentOrder.id}));
        })
        .then(unwrapResult)
        .then(async () => {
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
        .catch((e: AppError) => {})
        .finally(() => setLoading(false));
    } else {
      const serviceIds = selectedServices?.map(it => it.id) ?? [];
      const date = appointmentDate ?? '';
      let specialistIds: number[];
      let appointmentDates: string[];
      const visitSlots = selectedVisitSlots ?? [];
      if (visitSlots.length > 0) {
        const slotsBySpecialistId = [...visitSlots].sort(
          (a, b) => a.specialistId - b.specialistId,
        );
        specialistIds = slotsBySpecialistId.map(s => s.specialistId);
        const singleSlotUseGlobalDate =
          visitSlots.length === 1 && !(visitSlots[0].appointmentDate?.trim());
        appointmentDates = singleSlotUseGlobalDate && date
          ? [date]
          : slotsBySpecialistId.map(s =>
              s.appointmentDate?.trim()
                ? s.appointmentDate
                : visitSlots.length === 1
                ? date
                : '',
            );
        appointmentDates = appointmentDates.filter(Boolean);
      } else {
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
      const hasPaymentSelection =
        (selectedPaymentToken != null && selectedPaymentToken !== '') ||
        savedPaymentMethodId != null;
      if (needsPayment && !hasPaymentSelection) {
        setPaymentError('confirmOrder:paymentSelectMethod');
        return;
      }
      setPaymentError(null);
      setLoading(true);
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
        .then(validateRes => {
          setValidateResult(validateRes.data ?? null);
          return dispatch(
            postBookingConfirmRequest({
              appointmentDates,
              serviceIds,
              specialistIds,
              address: textAddress || '',
              comment: commentary,
              locationCoords: location
                ? {lat: location.latitude, lng: location.longitude}
                : {lat: 0, lng: 0},
              giftCardCode: appliedGiftCard?.code,
              ...(needsPayment && selectedPaymentToken != null
                ? {paymentToken: selectedPaymentToken}
                : needsPayment && savedPaymentMethodId != null
                  ? {savedPaymentMethodId}
                  : {}),
            }),
          );
        })
        .then(unwrapResult)
        .then(async res => {
          // Backend returns redirectURL (and possibly confirmationUrl) inside res.data
          const data = (res as {data?: {redirectURL?: string; confirmationUrl?: string}})
            ?.data;
          const confirmationUrl =
            data?.redirectURL ?? data?.confirmationUrl ?? undefined;
          try {
            let granted =
              (await NativeCalendar.checkPermission()) === 'granted';
            if (!granted) await NativeCalendar.requestPermission();
            granted = (await NativeCalendar.checkPermission()) === 'granted';
            if (granted && selectedServices?.length) {
              const title = selectedServices.map(s => s.name).join(', ');
              const dateForCalendar =
                appointmentDates?.length > 0
                  ? appointmentDates[0]
                  : appointmentDate ?? '';
              const startMs = dayjs(dateForCalendar).valueOf();
              const totalMinutes = selectedServices.reduce(
                (a, s) => a + s.duration,
                0,
              );
              const endMs = startMs + totalMinutes * 60 * 1000;
              await NativeCalendar.addEvent(
                title,
                startMs,
                endMs,
                textAddress ?? undefined,
                commentary || undefined,
              );
            }
          } catch (_) {}

          if (
            confirmationUrl != null &&
            typeof confirmationUrl === 'string' &&
            confirmationUrl !== ''
          ) {
            navigation.navigate('PaymentConfirmationWebView', {
              url: confirmationUrl,
            });
          } else {
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{name: 'TabStack'}],
              }),
            );
          }
        })
        .catch((e: AppError) => {})
        .finally(() => setLoading(false));
    }
  };

  const remainingToPay = validateResult?.remainingToPay;
  const needsPayment =
    remainingToPay != null &&
    remainingToPay !== '' &&
    Number(remainingToPay) > 0;

  const onSelectNewCard = useCallback(() => {
    setSavedPaymentMethodId(null);
    navigation.navigate('AddPaymentMethod', {fromConfirmOrder: true});
  }, [navigation]);

  const onSelectSavedCard = useCallback((id: number) => {
    setSavedPaymentMethodId(id);
    setSelectedPaymentToken(null);
    setSelectedPaymentLast4(null);
  }, []);

  return {
    appliedGiftCard,
    appointmentDate,
    commentary,
    displaySlots,
    effectiveTotal,
    getEffectivePriceForService,
    giftCardError,
    giftCode,
    giftDiscount,
    isEdit,
    isMultiMasterFlow,
    loading,
    needsPayment,
    onContinuePressed,
    onRemoveGiftCard,
    onSelectAnotherMaster,
    onSelectNewCard,
    onSelectSavedCard,
    onSelectServices,
    onVerifyGiftCode,
    paymentError,
    payments,
    savedPaymentMethodId,
    selectedPaymentLast4,
    selectedPaymentToken,
    selectedServices,
    selectedSpecialist,
    setCommentary,
    setGiftCode,
    setLoading,
    subtotal,
    totalDurationMinutes,
    validateResult,
    verifyLoading,
  };
};

export default useConfirmOrderController;
