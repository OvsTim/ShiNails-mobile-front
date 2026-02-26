import {useMemo, useState} from 'react';
import {CommonActions, StackActions, useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {unwrapResult} from '@reduxjs/toolkit';
import type {GiftCard} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  postBookingConfirmRequest,
  postBookingEditRequest,
  postVerifyGiftCardRequest,
} from 'appRedux/thunks';
import dayjs from 'dayjs';
import {AppError} from 'utils/handler.tsx';
import NativeCalendar from '../../../../specs/NativeCalendar.ts';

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
  const categories = useAppSelector(state => state.data.categories ?? []);
  const serviceByCategoryMap = useAppSelector(
    state => state.data.serviceByCategoryMap ?? {},
  );
  const navigation = useNavigation<StackNavigationProp<any>>();
  const dispatch = useAppDispatch();
  const location = useAppSelector(state => state.data.point);
  const textAddress = useAppSelector(state => state.data.textAddress);
  const currentOrder = useAppSelector(state => state.data.currentOrder);

  const [commentary, setCommentary] = useState('');
  const [giftCode, setGiftCode] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [appliedGiftCard, setAppliedGiftCard] = useState<GiftCard | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [giftCardError, setGiftCardError] = useState<string | null>(null);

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

  const onSelectAnotherMaster = () => {
    const state = navigation.getState();
    const routes = state.routes;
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
    if (!appliedGiftCard || !selectedServices?.length) return 0;
    if (appliedGiftCard.valueType === 'amount') {
      const balance = appliedGiftCard.balance
        ? parseFloat(appliedGiftCard.balance)
        : 0;
      if (Number.isNaN(balance) || balance <= 0) return 0;
      return Math.min(balance, subtotal);
    }
    if (appliedGiftCard.valueType === 'service' && appliedGiftCard.serviceId != null) {
      const match = selectedServices.find(
        s => s.id === appliedGiftCard.serviceId,
      );
      return match ? parseInt(match.price, 10) : 0;
    }
    return 0;
  }, [appliedGiftCard, selectedServices, subtotal]);

  const effectiveTotal = subtotal - giftDiscount;

  const getEffectivePriceForService = (serviceId: number, originalPrice: string): number => {
    if (!appliedGiftCard?.valueType || appliedGiftCard.valueType !== 'service') {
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
          const payload = result.payload as { card: GiftCard };
          setAppliedGiftCard(payload.card);
          setGiftCardError(null);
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
  };

  const onContinuePressed = () => {
    if (loading) return;
    if (isEdit === true) {
      if (!currentOrder) {
        return;
      }

      setLoading(true);
      let data: any = {
        address: textAddress,
        appointmentDate: appointmentDate,
        serviceIds: selectedServices?.map(s => s.id),
        specialistId: selectedSpecialist?.id,
      };
      if (commentary) {
        data.comment = commentary;
      }

      dispatch(postBookingEditRequest({data, id: currentOrder.id}))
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
      setLoading(true);
      dispatch(
        postBookingConfirmRequest({
          address: textAddress || '',
          appointmentDate: appointmentDate || '',
          comment: commentary,
          locationCoords: location
            ? {lat: location.latitude, lng: location.longitude}
            : {lat: 0, lng: 0},
          serviceIds: selectedServices?.map(it => it.id) || [],
          specialistId: selectedSpecialist?.id || 0,
        }),
      )
        .then(unwrapResult)
        .then(async () => {
          try {
            let granted =
              (await NativeCalendar.checkPermission()) === 'granted';
            if (!granted) await NativeCalendar.requestPermission();
            granted = (await NativeCalendar.checkPermission()) === 'granted';
            if (granted && selectedServices?.length) {
              const title = selectedServices.map(s => s.name).join(', ');
              const startMs = dayjs(appointmentDate).valueOf();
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

          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{name: 'TabStack'}],
            }),
          );
        })
        .catch((e: AppError) => {})
        .finally(() => setLoading(false));
    }
  };

  return {
    activeIndex,
    appliedGiftCard,
    appointmentDate,
    commentary,
    effectiveTotal,
    giftCardError,
    giftCode,
    getEffectivePriceForService,
    giftDiscount,
    isEdit,
    loading,
    onContinuePressed,
    onRemoveGiftCard,
    onSelectAnotherMaster,
    onSelectServices,
    onVerifyGiftCode,
    selectedServices,
    selectedSpecialist,
    setActiveIndex,
    setCommentary,
    setGiftCode,
    setLoading,
    subtotal,
    verifyLoading,
  };
};

export default useConfirmOrderController;
