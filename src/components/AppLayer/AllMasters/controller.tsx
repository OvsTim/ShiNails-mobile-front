import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Category, Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getMastersByCategoryRequest,
  postBookingSpecialistsRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import {
  getOrderedSlotsForPayload,
  setSelectedSpecialist,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import {RootStackParamList} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {
  buildVisitSlotsFromServicesAndSpecialists,
  getDistinctSpecialistCount,
  isNonGroupAllMastersContinueReady,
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

const EMPTY_SLOTS: VisitSlot[] = [];
const EMPTY_CATEGORIES: Category[] = [];

const useAllMastersController = () => {
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const {t: tCommon} = useTranslation(['common']);
  const isAnonymous = useIsAnonymous();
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
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_CATEGORIES,
  );
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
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
  const [wrongMasterModalVisible, setWrongMasterModalVisible] = useState(false);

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
      isNonGroupAllMastersContinueReady(
        slots,
        selectedService,
        selectedSpecialist,
      ),
    [isEdit, selectedService, slots, selectedSpecialist],
  );

  const isGoToServicesVisible = useMemo(
    () =>
      !isEdit &&
      !fromConfirmOrder &&
      serviceIds.length === 0 &&
      slots.length > 0,
    [isEdit, fromConfirmOrder, serviceIds.length, slots.length],
  );

  /** Чипы категорий: только когда нет выбранных услуг в create-flow. */
  const showCategoryPicker = useMemo(
    () => !isEdit && (selectedService?.length ?? 0) === 0,
    [isEdit, selectedService],
  );

  /**
   * «Просто список мастеров» с главной / карточки мастера: без услуг в бронировании.
   * Здесь только GET по категории. Иначе в Redux могли остаться selectedServices — нельзя
   * ориентироваться только на их длину.
   */
  const browseMastersCatalogOnly = useMemo(
    () =>
      !isEdit && fromAllServices !== true && fromConfirmOrder !== true,
    [isEdit, fromAllServices, fromConfirmOrder],
  );

  useEffect(() => {
    if (!browseMastersCatalogOnly) return;
    if (selectedCategory != null) return;
    const firstId = categories[0]?.id;
    if (firstId != null) setSelectedCategory(firstId);
  }, [browseMastersCatalogOnly, categories, selectedCategory]);

  const isEditContinueVisible = useMemo(
    () =>
      isEdit &&
      Boolean(currentOrder) &&
      Boolean(editAppointmentDate) &&
      isNonGroupAllMastersContinueReady(
        slots,
        editServices,
        selectedSpecialist,
      ),
    [
      isEdit,
      currentOrder,
      editAppointmentDate,
      editServices,
      slots,
      selectedSpecialist,
    ],
  );

  const onGoToServicesPressed = useCallback(() => {
    if (!isGoToServicesVisible) return;
    if (isAnonymous) {
      showToast(tCommon('authorizationRequired'), 'warn');
      navigation.navigate('TabStack', {screen: 'Profile'});
      return;
    }

    navigation.navigate('AllServices', {categoryId: undefined});
  }, [
    isAnonymous,
    isGoToServicesVisible,
    navigation,
    showToast,
    tCommon,
  ]);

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
        const initialSlots = buildVisitSlotsFromServicesAndSpecialists({
          appointmentDate: editAppointmentDate,
          fallbackSpecialist: selectedSpecialist,
          services: editServices,
          specialists: currentOrder?.specialists,
        });
        if (initialSlots.length > 0) {
          dispatch(setSelectedVisitSlots(initialSlots));
        }
      } else if (isEdit && editAppointmentDate && slots.length > 0) {
        const nextSlots = slots.map(slot => ({
          ...slot,
          appointmentDate: editAppointmentDate,
        }));
        const hasMismatch = slots.some(
          slot => slot.appointmentDate !== editAppointmentDate,
        );
        if (hasMismatch) {
          dispatch(setSelectedVisitSlots(nextSlots));
        }
      }

      const appointmentDateForSpecialists =
        (isEdit ? editAppointmentDate : appointmentDate)?.trim() ||
        slotsRef.current?.[0]?.appointmentDate?.trim();

      if (browseMastersCatalogOnly) {
        const categoryId = selectedCategory ?? categories[0]?.id;
        if (categoryId != null) {
          dispatch(getMastersByCategoryRequest(categoryId))
            .then(unwrapResult)
            .then(response => {
              setList(response.specialists ?? []);
            })
            .catch(() => setList([]));
        } else {
          setList([]);
        }
        return;
      }

      if (serviceIds.length === 0) {
        setList([]);
        return;
      }

      const specialistsRequestParams = {
        serviceIds,
        ...(appointmentDateForSpecialists
          ? {appointmentDate: appointmentDateForSpecialists}
          : {}),
        ...(isEdit && currentOrder?.id != null
          ? {appointmentId: currentOrder.id}
          : {}),
      };

      dispatch(postBookingSpecialistsRequest(specialistsRequestParams))
        .then(unwrapResult)
        .then(response => {
          const specialists = response.specialists ?? [];
          setList(specialists);
          if (!isEdit && serviceIds.length > 0 && specialists.length > 0) {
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
      currentOrder?.id,
      selectedCategory,
      browseMastersCatalogOnly,
      categories,
    ]),
  );

  const toggleMaster = useCallback(
    (specialist: Specialist) => {
      if (!isEdit && isAnonymous) {
        showToast(tCommon('authorizationRequired'), 'warn');
        navigation.navigate('TabStack', {screen: 'Profile'});
        return;
      }

      const dateForSlot = isEdit ? editAppointmentDate : appointmentDate;
      const existingSlot = slots.find(s => s.specialistId === specialist.id);
      if (existingSlot) {
        const next = slots.filter(s => s.specialistId !== specialist.id);
        dispatch(setSelectedVisitSlots(next.length ? next : undefined));
        if (!isEdit) {
          if (next.length === 0) {
            dispatch(setSelectedSpecialist(undefined));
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
          appointmentDate: dateForSlot ?? '',
          serviceId: undefined,
          specialistId: specialist.id,
          specialistName: specialist.name,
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
          serviceId,
          appointmentDate: existingDate,
          specialistId: specialist.id,
          specialistName: specialist.name,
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
          serviceId,
          appointmentDate: dateForSlot ?? '',
          specialistId: specialist.id,
          specialistName: specialist.name,
        };
        nextSlots = [...slots, newSlot];
      }

      if (nextSlots == null) return;

      if (!isEdit) {
        nextSelectedSpecialist =
          nextSlots.length === 1 ? specialist : undefined;
      }

      // Apply candidate state; navigation happens on the "Continue" button.
      dispatch(setSelectedVisitSlots(nextSlots));
      if (!isEdit) {
        dispatch(setSelectedSpecialist(nextSelectedSpecialist));
      }
    },
    [
      isAnonymous,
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
      showToast,
      tCommon,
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
      loadingEditContinue
    )
      return;
    const orderedSlots = getOrderedSlotsForPayload(slots);
    let editServiceIds: number[];
    let editSpecialistIds: number[];
    if (
      editServices.length > 0 &&
      slots.length === 1 &&
      getDistinctSpecialistCount(slots, selectedSpecialist) === 1
    ) {
      const sid = slots[0]!.specialistId;
      editServiceIds = editServices.map(s => s.id);
      editSpecialistIds = editServiceIds.map(() => sid);
    } else if (orderedSlots.length > 0) {
      editServiceIds = orderedSlots.map(s => s.serviceId!);
      editSpecialistIds = orderedSlots.map(s => s.specialistId);
    } else if (
      slots.length > 0 &&
      editServices &&
      slots.length === editServices.length
    ) {
      editServiceIds = editServices.map(s => s.id);
      editSpecialistIds = slots.map(s => s.specialistId);
    } else {
      return;
    }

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
        navigation.navigate('SelectLocation', {
          selectedAddress: undefined,
        } as never);
      })
      .catch(() => {})
      .finally(() => setLoadingEditContinue(false));
  }, [
    isEditContinueVisible,
    currentOrder,
    editAppointmentDate,
    editServices,
    slots,
    selectedSpecialist,
    loadingEditContinue,
    dispatch,
    navigation,
  ]);

  const onContinuePressed = useCallback(() => {
    if (isEdit) {
      return;
    }

    if (isAnonymous) {
      showToast(tCommon('authorizationRequired'), 'warn');
      navigation.navigate('TabStack', {screen: 'Profile'});
      return;
    }

    if (!isContinueVisible || !selectedService?.length || loadingContinue)
      return;

    setLoadingContinue(true);
    const orderedSlots = getOrderedSlotsForPayload(slots);
    let serviceIds: number[];
    let specialistIds: number[];
    let singleSlotExpanded = false;
    if (
      selectedService &&
      selectedService.length > 0 &&
      slots.length === 1 &&
      getDistinctSpecialistCount(slots, selectedSpecialist) === 1
    ) {
      const sid = slots[0]!.specialistId;
      serviceIds = selectedService.map(s => s.id);
      specialistIds = serviceIds.map(() => sid);
      singleSlotExpanded = selectedService.length > 1;
    } else if (orderedSlots.length > 0) {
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
    const resolvedDate =
      appointmentDate?.trim() ||
      slotsForDate
        .find(s => s.appointmentDate?.trim())
        ?.appointmentDate?.trim();

    const appointmentPayload: {
      appointmentDate?: string;
      appointmentDates?: string[];
    } = {};
    if (resolvedDate) {
      if (serviceIds.length > 1) {
        appointmentPayload.appointmentDates = singleSlotExpanded
          ? serviceIds.map(
              () => slots[0]!.appointmentDate?.trim() || resolvedDate,
            )
          : slotsForDate.map(s => s.appointmentDate?.trim() || resolvedDate);
      } else {
        appointmentPayload.appointmentDate =
          slotsForDate[0]?.appointmentDate?.trim() || resolvedDate;
      }
    }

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
    isAnonymous,
    isEdit,
    isContinueVisible,
    selectedService,
    slots,
    selectedSpecialist,
    appointmentDate,
    loadingContinue,
    dispatch,
    navigation,
    showToast,
    tCommon,
  ]);

  const onMasterSelectAndReturn = useCallback(() => {
    if (fromAllServices) {
      navigation.goBack();
    } else {
      navigation.navigate('AllServices', {categoryId: undefined});
    }
  }, [fromAllServices, navigation]);

  return {
    categories,
    editSlotsLoading,
    isEdit,
    isEditContinueVisible,
    list,
    getSlotForSpecialist,
    loadingContinue,
    isContinueVisible,
    loadingEditContinue,
    isGoToServicesVisible,
    onContinuePressed,
    onDismissWrongMasterModal,
    onEditContinuePressed,
    onGoToServicesPressed,
    onMasterSelectAndReturn,
    selectedCategory,
    selectedSpecialist,
    setSelectedCategory,
    showCategoryPicker,
    toggleMaster,
    wrongMasterModalVisible,
    selectedVisitSlots: slots,
  };
};

export default useAllMastersController;
