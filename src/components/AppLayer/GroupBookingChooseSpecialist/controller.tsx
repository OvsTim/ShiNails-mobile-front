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
  setAppointmentDate,
  setSelectedSpecialist,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';

/** Specialist can fill a slot with this category (undefined = wildcard, any master). */
function specialistCoversCategory(
  specialist: Specialist,
  categoryId: number | undefined,
): boolean {
  if (categoryId === undefined) return true;
  const catIds = specialist.categoryId;
  if (!catIds?.length) return true;
  return catIds.includes(categoryId);
}

/** Greedy assignment: which required slot categories are still unfilled. */
function getRemainingRequired(
  slots: VisitSlot[],
  list: Specialist[],
  requiredSlots: (number | undefined)[],
): (number | undefined)[] {
  const remaining = [...requiredSlots];
  for (const slot of slots) {
    const specialist = list.find(s => s.id === slot.specialistId);
    if (!specialist) continue;
    const idx = remaining.findIndex(r =>
      specialistCoversCategory(specialist, r),
    );
    if (idx >= 0) remaining.splice(idx, 1);
  }

  return remaining;
}

/** Can current slots be assigned to cover all required slot categories? */
function canSlotsCoverRequired(
  slots: VisitSlot[],
  list: Specialist[],
  requiredSlots: (number | undefined)[],
): boolean {
  return getRemainingRequired(slots, list, requiredSlots).length === 0;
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
  const [modalVisible, setModalVisible] = useState(false);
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

  const requiredSlots = useMemo(
    () => selectedServices?.map(s => s.categoryId) ?? [],
    [selectedServices],
  );

  const remainingRequired = useMemo(
    () => getRemainingRequired(slots, list, requiredSlots),
    [slots, list, requiredSlots],
  );

  const isContinueVisible = useMemo(
    () =>
      slots.length === requiredSlots.length &&
      canSlotsCoverRequired(slots, list, requiredSlots),
    [slots, requiredSlots, list],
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
        if (slots.length >= requiredSlots.length) {
          setModalVisible(true);
          return;
        }

        const canFill = remainingRequired.some(r =>
          specialistCoversCategory(specialist, r),
        );
        if (!canFill) {
          setModalVisible(true);
          return;
        }

        if (slots.length === 0) {
          dispatch(setSelectedSpecialist(undefined));
          dispatch(setAppointmentDate(undefined));
        }

        const newSlot: VisitSlot = {
          appointmentDate: '',
          specialistId: specialist.id,
          specialistName: specialist.name,
        };
        dispatch(setSelectedVisitSlots([...slots, newSlot]));
      }
    },
    [dispatch, slots, requiredSlots.length, remainingRequired],
  );

  const getSlotForSpecialist = useCallback(
    (specialistId: number) => slots.find(s => s.specialistId === specialistId),
    [slots],
  );

  const onDismissModal = useCallback(() => setModalVisible(false), []);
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
    const slotsBySpecialistId = [...slots].sort(
      (a, b) => a.specialistId - b.specialistId,
    );
    const specialistIds = slotsBySpecialistId.map(s => s.specialistId);
    const appointmentDates = slotsBySpecialistId.map(s => s.appointmentDate);
    dispatch(
      postBookingValidateRequest({
        appointmentDates,
        specialistIds,
        serviceIds: selectedServices.map(it => it.id),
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
    modalVisible,
    onContinuePressed,
    onDismissModal,
    onDismissWarningModal,
    toggleSpecialist,
    warningModalVisible,
  };
};

export default useGroupBookingChooseSpecialistController;
