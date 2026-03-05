import {useCallback, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import {
  setAppointmentDate,
  setSelectedSpecialist,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import {
  postBookingSpecialistsRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';

const useGroupBookingChooseSpecialistController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const selectedServices = useAppSelector(
    state => state.data.selectedServices,
  );
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const [list, setList] = useState<Specialist[]>([]);
  const [loadingContinue, setLoadingContinue] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const serviceIds = selectedServices?.map(it => it.id);
      dispatch(
        postBookingSpecialistsRequest(
          serviceIds?.length ? {serviceIds} : undefined,
        ),
      )
        .then(unwrapResult)
        .then(response => {
          setList(response.specialists ?? []);
        });
    }, [dispatch, selectedServices]),
  );

  const slots = selectedVisitSlots ?? [];
  const allSlotsHaveDate =
    slots.length > 0 && slots.every(s => s.appointmentDate?.trim() !== '');
  const isContinueVisible = allSlotsHaveDate;

  const toggleSpecialist = useCallback(
    (specialist: Specialist) => {
      const existing = slots.find(s => s.specialistId === specialist.id);
      if (existing) {
        const next = slots.filter(s => s.specialistId !== specialist.id);
        dispatch(setSelectedVisitSlots(next.length ? next : undefined));
        if (next.length === 0) {
          dispatch(setSelectedSpecialist(undefined));
          dispatch(setAppointmentDate(undefined));
        }
      } else {
        if (slots.length === 0) {
          dispatch(setSelectedSpecialist(undefined));
          dispatch(setAppointmentDate(undefined));
        }
        const newSlot: VisitSlot = {
          specialistId: specialist.id,
          appointmentDate: '',
          specialistName: specialist.name,
        };
        dispatch(setSelectedVisitSlots([...slots, newSlot]));
      }
    },
    [dispatch, slots],
  );

  const getSlotForSpecialist = useCallback(
    (specialistId: number) => slots.find(s => s.specialistId === specialistId),
    [slots],
  );

  const onContinuePressed = useCallback(() => {
    if (!allSlotsHaveDate || !selectedServices?.length || loadingContinue)
      return;
    setLoadingContinue(true);
    const specialistIds = slots.map(s => s.specialistId);
    const appointmentDates = slots.map(s => s.appointmentDate);
    dispatch(
      postBookingValidateRequest({
        serviceIds: selectedServices.map(it => it.id),
        specialistIds,
        appointmentDates,
      }),
    )
      .then(unwrapResult)
      .then(() => {
        navigation.navigate('SelectLocation');
      })
      .catch(() => {})
      .finally(() => setLoadingContinue(false));
  }, [
    allSlotsHaveDate,
    dispatch,
    loadingContinue,
    navigation,
    selectedServices,
    slots,
  ]);

  return {
    getSlotForSpecialist,
    isContinueVisible,
    list,
    loadingContinue,
    onContinuePressed,
    toggleSpecialist,
  };
};

export default useGroupBookingChooseSpecialistController;
