import {useCallback, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation, useRoute} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getBookingSlotsRequest,
  postBookingSpecialistsRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import {
  getOrderedSlotsForPayload,
  setAppointmentDate,
  setEditAppointmentDate,
  setEditSelectedSpecialist,
  setSelectedSpecialist,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import dayjs from 'dayjs';
import {RootStackParamList} from 'navigation/paramList';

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

const EMPTY_SLOTS: VisitSlot[] = [];

const useAllMastersController = () => {
  const dispatch = useAppDispatch();
  const isEdit = useAppSelector(state => state.data.isEdit);
  const route = useRoute<{params?: RootStackParamList['AllMasters']}>();
  const fromAllServices = route.params?.fromAllServices;
  const editAppointmentDate = useAppSelector(
    state => state.data.editAppointmentDate,
  );
  const editServices = useAppSelector(state => state.data.editServices);
  const selectedService = useAppSelector(state =>
    isEdit ? state.data.editServices : state.data.selectedServices,
  );
  const [list, setList] = useState<Specialist[]>([]);
  const [editSlotsLoading, setEditSlotsLoading] = useState(false);
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const selectedSpecialist = useAppSelector(state =>
    isEdit ? state.data.editSelectedSpecialist : state.data.selectedSpecialist,
  );
  const appointmentDate = useAppSelector(state => state.data.appointmentDate);
  const navigation = useNavigation();
  const [loadingContinue, setLoadingContinue] = useState(false);
  const slotsRef = useRef<VisitSlot[]>([]);

  const serviceIds = useMemo(
    () => selectedService?.map(it => it.id) ?? [],
    [selectedService],
  );
  const slots = selectedVisitSlots ?? EMPTY_SLOTS;

  const remainingServiceIds = useMemo(
    () => getRemainingServiceIds(slots, serviceIds),
    [slots, serviceIds],
  );

  const isContinueVisible = useMemo(
    () =>
      !isEdit &&
      selectedService != null &&
      selectedService.length > 0 &&
      slots.length === selectedService.length,
    [isEdit, selectedService, slots.length],
  );

  const isGoToServicesVisible = useMemo(
    () => !isEdit && serviceIds.length === 0 && slots.length > 0,
    [isEdit, serviceIds.length, slots.length],
  );

  const onGoToServicesPressed = useCallback(() => {
    if (!isGoToServicesVisible) return;
    navigation.navigate('AllServices', {categoryId: undefined});
  }, [isGoToServicesVisible, navigation]);

  useFocusEffect(
    useCallback(() => {
      slotsRef.current = slots;
      dispatch(
        postBookingSpecialistsRequest(
          serviceIds.length > 0 ? {serviceIds} : undefined,
        ),
      )
        .then(unwrapResult)
        .then(response => {
          const specialists = response.specialists ?? [];
          setList(specialists);
          if (
            !isEdit &&
            serviceIds.length > 0 &&
            specialists.length > 0
          ) {
            const ids = new Set(specialists.map(s => s.id));
            const currentSlots = slotsRef.current;
            const filtered =
              currentSlots?.filter(s => ids.has(s.specialistId)) ?? [];
            if (filtered.length !== (currentSlots?.length ?? 0)) {
              dispatch(
                setSelectedVisitSlots(
                  filtered.length > 0 ? filtered : undefined,
                ),
              );
              if (filtered.length === 0) {
                dispatch(setSelectedSpecialist(undefined));
                dispatch(setAppointmentDate(undefined));
              }
            }
          }
        });
    }, [dispatch, serviceIds, isEdit, slots]),
  );

  const onEditMasterSelect = useCallback(
    (specialist: Specialist) => {
      if (!editServices?.length) {
        dispatch(setEditSelectedSpecialist(specialist));
        dispatch(setEditAppointmentDate(undefined));
        navigation.goBack();
        return;
      }

      if (!editAppointmentDate) {
        dispatch(setEditSelectedSpecialist(specialist));
        dispatch(setEditAppointmentDate(undefined));
        navigation.goBack();
        return;
      }

      const totalDuration = editServices.reduce(
        (acc, s) => acc + (s.duration ?? 0),
        0,
      );
      setEditSlotsLoading(true);
      dispatch(
        getBookingSlotsRequest({
          totalDuration,
          date: dayjs(editAppointmentDate).format('YYYY-MM-DD'),
          specialistId: specialist.id,
        }),
      )
        .then(unwrapResult)
        .then(res => {
          const timeStr = dayjs(editAppointmentDate).format('HH:mm');
          const slotExists = (res.slots ?? []).some(
            slot => slot.trim() === timeStr,
          );
          dispatch(setEditSelectedSpecialist(specialist));
          if (!slotExists) {
            dispatch(setEditAppointmentDate(undefined));
          }

          navigation.goBack();
        })
        .finally(() => setEditSlotsLoading(false));
    },
    [dispatch, editAppointmentDate, editServices, navigation],
  );

  const toggleMaster = useCallback(
    (specialist: Specialist) => {
      if (isEdit) return;

      const existingSlot = slots.find(s => s.specialistId === specialist.id);
      if (existingSlot) {
        const next = slots.filter(s => s.specialistId !== specialist.id);
        dispatch(setSelectedVisitSlots(next.length ? next : undefined));
        if (next.length === 0) {
          dispatch(setSelectedSpecialist(undefined));
          dispatch(setAppointmentDate(undefined));
        } else if (next.length === 1) {
          const one = list.find(s => s.id === next[0].specialistId);
          dispatch(setSelectedSpecialist(one ?? undefined));
        } else {
          dispatch(setSelectedSpecialist(undefined));
        }
        return;
      }

      if (serviceIds.length === 0) {
        const newSlot: VisitSlot = {
          specialistId: specialist.id,
          specialistName: specialist.name,
          appointmentDate: appointmentDate ?? '',
          serviceId: undefined,
        };
        const next = [...slots, newSlot];
        dispatch(setSelectedVisitSlots(next));
        if (next.length === 1) {
          dispatch(setSelectedSpecialist(specialist));
        } else {
          dispatch(setSelectedSpecialist(undefined));
        }
        return;
      }

      if (slots.length >= serviceIds.length) {
        const replaceableIndex = slots.findIndex(slot =>
          slot.serviceId != null &&
          specialistQualifiedForService(specialist, slot.serviceId),
        );
        if (replaceableIndex < 0) return;
        const newSlots = [...slots];
        const serviceId = newSlots[replaceableIndex].serviceId;
        const existingDate =
          newSlots[replaceableIndex].appointmentDate?.trim() ||
          appointmentDate ||
          '';
        newSlots[replaceableIndex] = {
          specialistId: specialist.id,
          specialistName: specialist.name,
          appointmentDate: existingDate,
          serviceId,
        };
        dispatch(setSelectedVisitSlots(newSlots));
        if (newSlots.length === 1) {
          dispatch(setSelectedSpecialist(specialist));
        } else {
          dispatch(setSelectedSpecialist(undefined));
        }
        return;
      }

      const qualifiedForRemaining = remainingServiceIds.filter(sid =>
        specialistQualifiedForService(specialist, sid),
      );
      if (qualifiedForRemaining.length === 0) return;

      const serviceId = qualifiedForRemaining[0];
      const newSlot: VisitSlot = {
        specialistId: specialist.id,
        specialistName: specialist.name,
        appointmentDate: appointmentDate ?? '',
        serviceId,
      };
      const next = [...slots, newSlot];
      dispatch(setSelectedVisitSlots(next));
      if (next.length === 1) {
        dispatch(setSelectedSpecialist(specialist));
      } else {
        dispatch(setSelectedSpecialist(undefined));
      }
    },
    [
      isEdit,
      dispatch,
      slots,
      serviceIds.length,
      remainingServiceIds,
      list,
      appointmentDate,
    ],
  );

  const getSlotForSpecialist = useCallback(
    (specialistId: number) => slots.find(s => s.specialistId === specialistId),
    [slots],
  );

  const onContinuePressed = useCallback(() => {
    if (isEdit) {
      navigation.goBack();
      return;
    }

    if (!isContinueVisible || !selectedService?.length || loadingContinue) return;

    setLoadingContinue(true);
    const orderedSlots = getOrderedSlotsForPayload(slots);
    let serviceIds: number[];
    let specialistIds: number[];
    if (orderedSlots.length > 0) {
      serviceIds = orderedSlots.map(s => s.serviceId!);
      specialistIds = orderedSlots.map(s => s.specialistId);
    } else if (
      slots.length > 0 &&
      selectedService &&
      slots.length === selectedService.length
    ) {
      // Slots exist but lack serviceId (e.g. created in SelectDateTime before service was set). Assign by index.
      serviceIds = selectedService.map(s => s.id);
      specialistIds = slots.map(s => s.specialistId);
    } else {
      serviceIds = [];
      specialistIds = [];
    }
    if (serviceIds.length === 0 || specialistIds.length === 0) {
      setLoadingContinue(false);
      return;
    }
    // Single-day flow: send only one appointmentDate
    const singleDate =
      appointmentDate?.trim() ||
      (slots.length > 0 ? slots[0].appointmentDate?.trim() : undefined);
    dispatch(
      postBookingValidateRequest({
        serviceIds,
        specialistIds,
        ...(singleDate ? {appointmentDate: singleDate} : {}),
      }),
    )
      .then(unwrapResult)
      .then(() => {
        navigation.navigate('SelectLocation');
      })
      .catch(() => {})
      .finally(() => setLoadingContinue(false));
  }, [
    isEdit,
    isContinueVisible,
    selectedService,
    slots,
    appointmentDate,
    loadingContinue,
    dispatch,
    navigation,
  ]);

  const onMasterSelectAndReturn = useCallback(() => {
    if (fromAllServices) {
      navigation.goBack();
    } else {
      navigation.navigate('AllServices', {categoryId: undefined});
    }
  }, [fromAllServices, navigation]);

  return {
    editSlotsLoading,
    isEdit,
    list,
    loadingContinue,
    onContinuePressed,
    onEditMasterSelect,
    onGoToServicesPressed,
    onMasterSelectAndReturn,
    selectedSpecialist,
    selectedVisitSlots: slots,
    toggleMaster,
    getSlotForSpecialist,
    isContinueVisible,
    isGoToServicesVisible,
  };
};

export default useAllMastersController;
