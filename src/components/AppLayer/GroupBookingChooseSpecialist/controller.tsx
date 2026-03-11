import {useCallback, useMemo, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  postBookingSpecialistsRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import {
  getOrderedSlotsForPayload,
  setAppointmentDate,
  setSelectedSpecialist,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';

function specialistQualifiedForService(
  specialist: Specialist,
  serviceId: number,
): boolean {
  const ids = specialist.qualifiedServiceIds;
  if (!ids?.length) return false;
  return ids.includes(serviceId);
}

function getRemainingServiceIds(
  slots: VisitSlot[],
  serviceIds: number[],
): number[] {
  const covered = new Set(slots.map(s => s.serviceId).filter(Boolean));
  return serviceIds.filter(id => !covered.has(id));
}

const useGroupBookingChooseSpecialistController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const [list, setList] = useState<Specialist[]>([]);
  const [loadingContinue, setLoadingContinue] = useState(false);
  const [warningModalVisible, setWarningModalVisible] = useState(false);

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

  const requiredServiceIds = useMemo(
    () => selectedServices?.map(s => s.id) ?? [],
    [selectedServices],
  );

  const remainingServiceIds = useMemo(
    () => getRemainingServiceIds(slots, requiredServiceIds),
    [slots, requiredServiceIds],
  );

  const isContinueVisible = useMemo(
    () =>
      selectedServices != null &&
      selectedServices.length > 0 &&
      slots.length === selectedServices.length,
    [slots.length, selectedServices],
  );

  const firstMissingDateIndex = useMemo(() => {
    const slotWithoutDate = slots.find(s => !s.appointmentDate?.trim());
    if (!slotWithoutDate) return -1;
    return list.findIndex(sp => sp.id === slotWithoutDate.specialistId);
  }, [slots, list]);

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
        const qualifiedForRemaining = remainingServiceIds.filter(sid =>
          specialistQualifiedForService(specialist, sid),
        );

        if (slots.length >= requiredServiceIds.length) {
          const replaceableIndex = slots.findIndex(slot =>
            slot.serviceId != null &&
            specialistQualifiedForService(specialist, slot.serviceId),
          );
          if (replaceableIndex < 0) return;
          const newSlots = [...slots];
          const serviceId = newSlots[replaceableIndex].serviceId;
          newSlots[replaceableIndex] = {
            specialistId: specialist.id,
            specialistName: specialist.name,
            appointmentDate: newSlots[replaceableIndex].appointmentDate ?? '',
            serviceId,
          };
          dispatch(setSelectedVisitSlots(newSlots));
          return;
        }

        if (qualifiedForRemaining.length === 0) return;

        if (slots.length === 0) {
          dispatch(setSelectedSpecialist(undefined));
          dispatch(setAppointmentDate(undefined));
        }

        const serviceId = qualifiedForRemaining[0];
        const newSlot: VisitSlot = {
          appointmentDate: '',
          specialistId: specialist.id,
          specialistName: specialist.name,
          serviceId,
        };
        dispatch(setSelectedVisitSlots([...slots, newSlot]));
      }
    },
    [
      dispatch,
      slots,
      requiredServiceIds.length,
      remainingServiceIds,
    ],
  );

  const getSlotForSpecialist = useCallback(
    (specialistId: number) => slots.find(s => s.specialistId === specialistId),
    [slots],
  );

  const onDismissWarningModal = useCallback(
    () => setWarningModalVisible(false),
    [],
  );

  const onContinuePressed = useCallback(() => {
    if (!selectedServices?.length || loadingContinue) return;
    if (!allSlotsHaveDate) {
      setWarningModalVisible(true);
      return;
    }

    setLoadingContinue(true);
    const orderedSlots = getOrderedSlotsForPayload(slots);
    const serviceIds = orderedSlots.map(s => s.serviceId!);
    const specialistIds = orderedSlots.map(s => s.specialistId);
    const appointmentDates = orderedSlots.map(s => s.appointmentDate ?? '');
    dispatch(
      postBookingValidateRequest({
        appointmentDates,
        specialistIds,
        serviceIds,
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
    firstMissingDateIndex,
    getSlotForSpecialist,
    isContinueVisible,
    list,
    loadingContinue,
    onContinuePressed,
    onDismissWarningModal,
    toggleSpecialist,
    warningModalVisible,
  };
};

export default useGroupBookingChooseSpecialistController;
