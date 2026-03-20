import {useCallback, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation, useRoute} from '@react-navigation/native';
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
  const fromConfirmOrder = route.params?.fromConfirmOrder === true;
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
  const currentOrder = useAppSelector(state => state.data.currentOrder);
  const navigation = useNavigation();
  const [loadingContinue, setLoadingContinue] = useState(false);
  const [loadingEditContinue, setLoadingEditContinue] = useState(false);
  const slotsRef = useRef<VisitSlot[]>([]);
  const [wrongMasterModalVisible, setWrongMasterModalVisible] =
    useState(false);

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
    () =>
      !isEdit &&
      !fromConfirmOrder &&
      serviceIds.length === 0 &&
      slots.length > 0,
    [isEdit, fromConfirmOrder, serviceIds.length, slots.length],
  );

  const isEditContinueVisible = useMemo(
    () =>
      isEdit &&
      Boolean(currentOrder) &&
      Boolean(editAppointmentDate) &&
      (editServices?.length ?? 0) > 0 &&
      slots.length === (editServices?.length ?? 0),
    [
      isEdit,
      currentOrder,
      editAppointmentDate,
      editServices?.length,
      slots.length,
    ],
  );

  const onGoToServicesPressed = useCallback(() => {
    if (!isGoToServicesVisible) return;
    navigation.navigate('AllServices', {categoryId: undefined});
  }, [isGoToServicesVisible, navigation]);

  useFocusEffect(
    useCallback(() => {
      slotsRef.current = slots;
      if (
        isEdit &&
        editServices?.length &&
        editAppointmentDate &&
        selectedSpecialist &&
        slots.length === 0
      ) {
        const initialSlots: VisitSlot[] =
          editServices.length === 1
            ? editServices.map(s => ({
                specialistId: selectedSpecialist.id,
                specialistName: selectedSpecialist.name,
                appointmentDate: editAppointmentDate,
                serviceId: s.id,
              }))
            : [
                {
                  specialistId: selectedSpecialist.id,
                  specialistName: selectedSpecialist.name,
                  appointmentDate: editAppointmentDate,
                  serviceId: editServices[0].id,
                },
              ];
        dispatch(setSelectedVisitSlots(initialSlots));
      }
      const appointmentDateForSpecialists =
        (isEdit ? editAppointmentDate : appointmentDate)?.trim() ||
        slotsRef.current?.[0]?.appointmentDate?.trim();
      dispatch(
        postBookingSpecialistsRequest(
          serviceIds.length > 0
            ? {
                serviceIds,
                ...(appointmentDateForSpecialists
                  ? {appointmentDate: appointmentDateForSpecialists}
                  : {}),
              }
            : undefined,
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
    }, [
      dispatch,
      serviceIds,
      isEdit,
      slots.length,
      editServices,
      editAppointmentDate,
      appointmentDate,
      selectedSpecialist,
    ]),
  );

  const toggleMaster = useCallback(
    (specialist: Specialist) => {
      const dateForSlot = isEdit ? editAppointmentDate : appointmentDate;
      const existingSlot = slots.find(s => s.specialistId === specialist.id);
      if (existingSlot) {
        const next = slots.filter(s => s.specialistId !== specialist.id);
        dispatch(setSelectedVisitSlots(next.length ? next : undefined));
        if (!isEdit) {
          if (next.length === 0) {
            dispatch(setSelectedSpecialist(undefined));
            dispatch(setAppointmentDate(undefined));
          } else if (next.length === 1) {
            const one = list.find(s => s.id === next[0].specialistId);
            dispatch(setSelectedSpecialist(one ?? undefined));
          } else {
            dispatch(setSelectedSpecialist(undefined));
          }
        }

        return;
      }

      // Compute candidate state first, then optionally validate before applying.
      let nextSlots: VisitSlot[] | undefined;
      let nextSelectedSpecialist: Specialist | undefined;

      if (serviceIds.length === 0) {
        const newSlot: VisitSlot = {
          specialistId: specialist.id,
          specialistName: specialist.name,
          appointmentDate: dateForSlot ?? '',
          serviceId: undefined,
        };
        nextSlots = [...slots, newSlot];
      } else if (slots.length >= serviceIds.length) {
        const replaceableIndex = slots.findIndex(
          slot =>
            slot.serviceId != null &&
            specialistQualifiedForService(specialist, slot.serviceId),
        );
        if (replaceableIndex < 0) {
          setWrongMasterModalVisible(true);
          return;
        }

        nextSlots = [...slots];
        const serviceId = nextSlots[replaceableIndex].serviceId;
        const existingDate =
          nextSlots[replaceableIndex].appointmentDate?.trim() ||
          dateForSlot ||
          '';
        nextSlots[replaceableIndex] = {
          specialistId: specialist.id,
          specialistName: specialist.name,
          appointmentDate: existingDate,
          serviceId,
        };
      } else {
        const qualifiedForRemaining = remainingServiceIds.filter(sid =>
          specialistQualifiedForService(specialist, sid),
        );
        if (qualifiedForRemaining.length === 0) {
          setWrongMasterModalVisible(true);
          return;
        }

        const serviceId = qualifiedForRemaining[0];
        const newSlot: VisitSlot = {
          specialistId: specialist.id,
          specialistName: specialist.name,
          appointmentDate: dateForSlot ?? '',
          serviceId,
        };
        nextSlots = [...slots, newSlot];
      }

      if (nextSlots == null) return;

      if (!isEdit) {
        nextSelectedSpecialist = nextSlots.length === 1 ? specialist : undefined;
      }

      // Apply candidate state; navigation happens on the "Continue" button.
      dispatch(setSelectedVisitSlots(nextSlots));
      if (!isEdit) {
        dispatch(setSelectedSpecialist(nextSelectedSpecialist));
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
      editAppointmentDate,
      navigation,
      selectedService,
    ],
  );

  const onDismissWrongMasterModal = useCallback(() => {
    setWrongMasterModalVisible(false);
  }, []);

  const getSlotForSpecialist = useCallback(
    (specialistId: number) => slots.find(s => s.specialistId === specialistId),
    [slots],
  );

  const onEditContinuePressed = useCallback(() => {
    if (
      !isEditContinueVisible ||
      !currentOrder ||
      !editAppointmentDate ||
      !editServices?.length ||
      slots.length !== editServices.length ||
      loadingEditContinue
    )
      return;
    const orderedSlots = getOrderedSlotsForPayload(slots);
    const editServiceIds = orderedSlots.map(s => s.serviceId!);
    const editSpecialistIds = orderedSlots.map(s => s.specialistId);
    if (editServiceIds.length === 0 || editSpecialistIds.length === 0) {
      return;
    }
    setLoadingEditContinue(true);
    dispatch(
      postBookingValidateRequest({
        appointmentDate: editAppointmentDate,
        appointmentId: currentOrder.id,
        serviceIds: editServiceIds,
        specialistIds: editSpecialistIds,
      }),
    )
      .then(unwrapResult)
      .then(() => {
        navigation.navigate('SelectLocation');
      })
      .catch(() => {})
      .finally(() => setLoadingEditContinue(false));
  }, [
    isEditContinueVisible,
    currentOrder,
    editAppointmentDate,
    editServices,
    slots,
    loadingEditContinue,
    dispatch,
    navigation,
  ]);

  const onContinuePressed = useCallback(() => {
    if (isEdit) {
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

    const slotsForDate = orderedSlots.length > 0 ? orderedSlots : slots;
    const dateFallback =
      appointmentDate?.trim() ||
      slotsForDate.find(s => s.appointmentDate?.trim())?.appointmentDate?.trim();

    const appointmentPayload =
      dateFallback && slotsForDate.length > 0
        ? serviceIds.length > 1
          ? {
              appointmentDates: slotsForDate.map(s =>
                s.appointmentDate?.trim() ? s.appointmentDate : dateFallback,
              ),
            }
          : {appointmentDate: (slotsForDate[0]?.appointmentDate?.trim() || dateFallback)}
        : {};

    dispatch(
      postBookingValidateRequest({
        serviceIds,
        specialistIds,
        ...appointmentPayload,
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
    isEditContinueVisible,
    list,
    loadingContinue,
    loadingEditContinue,
    onContinuePressed,
    onEditContinuePressed,
    onGoToServicesPressed,
    onMasterSelectAndReturn,
    selectedSpecialist,
    selectedVisitSlots: slots,
    toggleMaster,
    getSlotForSpecialist,
    isContinueVisible,
    isGoToServicesVisible,
    wrongMasterModalVisible,
    onDismissWrongMasterModal,
  };
};

export default useAllMastersController;
