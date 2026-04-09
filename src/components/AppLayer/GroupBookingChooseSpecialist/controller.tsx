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
import {
  getDistinctSpecialistCount,
  slotsAlignWithSelectedServices,
  isGroupBookingSpecialistContinueReady,
} from 'utils/bookingVisitSlots';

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
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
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
      isGroupBookingSpecialistContinueReady(
        slots,
        selectedServices,
        selectedSpecialist,
      ),
    [slots, selectedServices, selectedSpecialist],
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
          const replaceableIndex = slots.findIndex(
            slot =>
              slot.serviceId != null &&
              specialistQualifiedForService(specialist, slot.serviceId),
          );
          if (replaceableIndex < 0) return;
          const newSlots = [...slots];
          const serviceId = newSlots[replaceableIndex].serviceId;
          newSlots[replaceableIndex] = {
            serviceId,
            appointmentDate: newSlots[replaceableIndex].appointmentDate ?? '',
            specialistId: specialist.id,
            specialistName: specialist.name,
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
          serviceId,
          appointmentDate: '',
          specialistId: specialist.id,
          specialistName: specialist.name,
        };
        dispatch(setSelectedVisitSlots([...slots, newSlot]));
      }
    },
    [dispatch, slots, requiredServiceIds.length, remainingServiceIds],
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
    if (!isContinueVisible || !selectedServices?.length || loadingContinue) {
      return;
    }

    if (!allSlotsHaveDate) {
      setWarningModalVisible(true);
      return;
    }

    setLoadingContinue(true);
    const orderedSlots = getOrderedSlotsForPayload(slots);
    let serviceIds: number[];
    let specialistIds: number[];
    let singleSlotExpanded = false;

    const alignedWithServices = slotsAlignWithSelectedServices(
      slots,
      selectedServices,
    );

    const oneSpecialistCoveringAllServices =
      selectedServices &&
      selectedServices.length > 0 &&
      !alignedWithServices &&
      getDistinctSpecialistCount(slots, selectedSpecialist) === 1 &&
      slots.length >= 1 &&
      slots.every(
        s =>
          s.specialistId != null &&
          Number(s.specialistId) === Number(slots[0]!.specialistId),
      );

    if (oneSpecialistCoveringAllServices) {
      const anchorSlot =
        slots.find(s => s.appointmentDate?.trim()) ?? slots[0]!;
      const sid = anchorSlot.specialistId;
      serviceIds = selectedServices.map(s => s.id);
      specialistIds = serviceIds.map(() => sid);
      singleSlotExpanded = selectedServices.length > 1;
    } else if (orderedSlots.length > 0) {
      serviceIds = orderedSlots.map(s => s.serviceId!);
      specialistIds = orderedSlots.map(s => s.specialistId);
    } else if (
      slots.length > 0 &&
      selectedServices &&
      slots.length === selectedServices.length
    ) {
      serviceIds = selectedServices.map(s => s.id);
      specialistIds = slots.map(s => s.specialistId);
    } else {
      serviceIds = [];
      specialistIds = [];
    }

    if (serviceIds.length === 0 || specialistIds.length === 0) {
      setLoadingContinue(false);
      return;
    }

    const slotsForDate = orderedSlots.length > 0 ? orderedSlots : slots;
    const resolvedDate =
      slotsForDate
        .find(s => s.appointmentDate?.trim())
        ?.appointmentDate?.trim() || '';

    const validateBody: {
      appointmentDate?: string;
      appointmentDates?: string[];
      serviceIds: number[];
      specialistIds: number[];
    } = {serviceIds, specialistIds};

    if (serviceIds.length > 1) {
      validateBody.appointmentDates = singleSlotExpanded
        ? serviceIds.map(
            () =>
              (
                slots.find(s => s.appointmentDate?.trim()) ?? slots[0]!
              ).appointmentDate?.trim() || resolvedDate,
          )
        : slotsForDate.map(s => s.appointmentDate?.trim() || resolvedDate);
    } else {
      validateBody.appointmentDate =
        slotsForDate[0]?.appointmentDate?.trim() || resolvedDate;
    }

    dispatch(postBookingValidateRequest(validateBody))
      .then(unwrapResult)
      .then(() => {
        navigation.navigate('SelectLocation');
      })
      .catch(() => {})
      .finally(() => setLoadingContinue(false));
  }, [
    allSlotsHaveDate,
    dispatch,
    isContinueVisible,
    loadingContinue,
    navigation,
    selectedServices,
    selectedSpecialist,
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
