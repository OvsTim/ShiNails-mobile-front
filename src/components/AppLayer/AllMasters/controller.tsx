import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  StackActions,
  useFocusEffect,
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Category, Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getMastersByCategoryRequest,
  postBookingEditPrepareTicketRequest,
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
import {
  allServicesClearEditFlowParams,
  RootStackParamList,
} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {
  buildVisitSlotsFromServicesAndSpecialists,
  getDistinctSpecialistCount,
  isNonGroupAllMastersContinueReady,
  resolveBookingPayloadSelectionWithFallback,
} from 'utils/bookingVisitSlots';
import i18n from 'utils/i18n';
import {stackContainsScreen} from 'utils/navigationStack';
import {errorToast, getThunkRejectionMessage} from 'utils/toasts';

const specialistQualifiedForService = (
  specialist: Specialist,
  serviceId: number,
): boolean => {
  const ids = specialist.qualifiedServiceIds;
  if (!ids?.length) return false;
  return ids.includes(serviceId);
};

const getRemainingServiceIds = (
  slots: VisitSlot[],
  serviceIds: number[],
): number[] => {
  const covered = new Set(slots.map(s => s.serviceId).filter(Boolean));
  return serviceIds.filter(id => !covered.has(id));
};

const EMPTY_SLOTS: VisitSlot[] = [];
const EMPTY_CATEGORIES: Category[] = [];
const DEFAULT_MASTERS_PAGE_SIZE = 20;

const useAllMastersController = () => {
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const {t: tCommon} = useTranslation(['common']);
  const isAnonymous = useIsAnonymous();
  const isEdit = useAppSelector(state => state.data.isEdit);
  const route = useRoute<{params?: RootStackParamList['AllMasters']}>();
  const fromAllServices = route.params?.fromAllServices;
  const fromConfirmOrder = route.params?.fromConfirmOrder === true;
  const giftCardCodeFromRoute = route.params?.giftCardCode;
  const editAppointmentDate = useAppSelector(
    state => state.data.editAppointmentDate,
  );
  const editServices = useAppSelector(state => state.data.editServices);
  const selectedService = useAppSelector(state =>
    isEdit ? state.data.editServices : state.data.selectedServices,
  );
  const [list, setList] = useState<Specialist[]>([]);
  const [mastersPagination, setMastersPagination] = useState<{
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  }>();
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_CATEGORIES,
  );
  const [selectedCategory, setSelectedCategory] = useState<
    number | undefined
  >();
  const [editSlotsLoading, _setEditSlotsLoading] = useState(false);
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const selectedSpecialist = useAppSelector(state =>
    isEdit ? state.data.editSelectedSpecialist : state.data.selectedSpecialist,
  );
  const appointmentDate = useAppSelector(state => state.data.appointmentDate);
  const currentOrder = useAppSelector(state => state.data.currentOrder);
  const navigation = useNavigation();
  const [loadingContinue] = useState(false);
  const [loadingEditContinue, setLoadingEditContinue] = useState(false);
  const slotsRef = useRef<VisitSlot[]>([]);
  const [wrongMasterModalVisible, setWrongMasterModalVisible] = useState(false);
  const [mastersLoading, setMastersLoading] = useState(false);
  const [mastersLoadingMore, setMastersLoadingMore] = useState(false);

  const serviceIds = useMemo(
    () => selectedService?.map(it => it.id) ?? [],
    [selectedService],
  );
  const slots = selectedVisitSlots ?? EMPTY_SLOTS;
  useEffect(() => {
    // Keep latest slots in ref; used after async masters refresh.
    slotsRef.current = slots;
  }, [slots]);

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
  const mastersHasNextPage = useMemo(
    () =>
      (mastersPagination?.page ?? 1) < (mastersPagination?.totalPages ?? 1),
    [mastersPagination],
  );

  const isGoToServicesVisible = useMemo(
    () =>
      !isEdit &&
      !fromConfirmOrder &&
      serviceIds.length === 0 &&
      slots.length > 0,
    [isEdit, fromConfirmOrder, serviceIds.length, slots.length],
  );

  /**
   * Каталог мастеров по категориям: нет выбранных услуг в текущей брони.
   * Только по route (`fromAllServices`) нельзя — params экрана могут залипать после AllServices.
   */
  const browseMastersCatalogOnly = useMemo(
    () => !isEdit && !fromConfirmOrder && serviceIds.length === 0,
    [isEdit, fromConfirmOrder, serviceIds.length],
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

    const masterIdsFromSlots = Array.from(
      new Set(
        (selectedVisitSlots ?? [])
          .map(slot => Number(slot.specialistId))
          .filter(Number.isFinite),
      ),
    );
    const fallbackMasterId =
      selectedSpecialist?.id != null ? [selectedSpecialist.id] : [];
    const masterIds =
      masterIdsFromSlots.length > 0 ? masterIdsFromSlots : fallbackMasterId;

    navigation.dispatch(
      StackActions.push('AllServices', {
        categoryId: undefined,
        masterFirst: true,
        ...(masterIds.length > 0 ? {masterIds} : {}),
        ...allServicesClearEditFlowParams,
      }),
    );
  }, [
    isAnonymous,
    isGoToServicesVisible,
    navigation,
    selectedVisitSlots,
    selectedSpecialist?.id,
    showToast,
    tCommon,
  ]);

  useFocusEffect(
    useCallback(() => {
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

      console.log('[AllMasters] useFocusEffect', {
        browseMastersCatalogOnly,
        fromConfirmOrder,
        isEdit,
        serviceIds,
        appointmentDate,
        editAppointmentDate,
        slotsLength: (selectedVisitSlots ?? []).length,
        selectedSpecialistId: selectedSpecialist?.id,
      });

      if (browseMastersCatalogOnly) {
        const categoryId = selectedCategory ?? categories[0]?.id;
        if (categoryId != null) {
          setMastersLoading(true);
          dispatch(
            getMastersByCategoryRequest({
              categoryId,
              limit: DEFAULT_MASTERS_PAGE_SIZE,
              mode: 'replace',
              page: 1,
            }),
          )
            .then(unwrapResult)
            .then(response => {
              setList(response.specialists ?? []);
              setMastersPagination(response.pagination);
            })
            .catch(() => {
              setList([]);
              setMastersPagination(undefined);
            })
            .finally(() => setMastersLoading(false));
        } else {
          setList([]);
          setMastersPagination(undefined);
        }

        return;
      }

      if (serviceIds.length === 0) {
        console.log('[AllMasters] no serviceIds — list cleared');
        setList([]);
        return;
      }

      const appointmentDateForSpecialists = isEdit
        ? editAppointmentDate?.trim()
        : appointmentDate?.trim();
      console.log('[AllMasters] appointmentDateForSpecialists:', appointmentDateForSpecialists);
      if (!appointmentDateForSpecialists) {
        console.log('[AllMasters] no appointmentDate — list cleared');
        setList([]);
        return;
      }

      const applySpecialistsResponse = (specialists: Specialist[]) => {
        setList(specialists);
        if (!isEdit && serviceIds.length > 0 && specialists.length > 0) {
          const ids = new Set(specialists.map(s => s.id));
          const currentSlots = slotsRef.current;
          const filtered =
            currentSlots?.filter(s => ids.has(s.specialistId)) ?? [];
          if (filtered.length !== (currentSlots?.length ?? 0)) {
            dispatch(
              setSelectedVisitSlots(filtered.length > 0 ? filtered : undefined),
            );
            if (filtered.length === 0) {
              dispatch(setSelectedSpecialist(undefined));
            }
          }
        }
      };

      if (fromConfirmOrder) {
        const giftCardCode =
          giftCardCodeFromRoute != null &&
          String(giftCardCodeFromRoute).trim() !== ''
            ? String(giftCardCodeFromRoute).trim()
            : undefined;

        const payloadSelection = resolveBookingPayloadSelectionWithFallback({
          appointmentDate,
          selectedSpecialist,
          services: selectedService,
          slots: selectedVisitSlots,
        });
        if (!payloadSelection) {
          errorToast(
            i18n.t('selectLocation:preOrderValidateFallback') as string,
          );
          navigation.goBack();

          return;
        }

        const validationThunk =
          isEdit && currentOrder?.id != null
            ? postBookingEditPrepareTicketRequest({
                bookingId: currentOrder.id,
                date: payloadSelection.appointmentDates[0] ?? '',
                pairs: payloadSelection.serviceIds.map((serviceId, index) => ({
                  masterId: Number(payloadSelection.specialistIds[index]),
                  serviceId,
                })),
              })
            : postBookingValidateRequest({
                appointmentDates: payloadSelection.appointmentDates,
                serviceIds: payloadSelection.serviceIds,
                specialistIds: payloadSelection.specialistIds,
                ...(giftCardCode != null ? {giftCardCode} : {}),
              });

        dispatch(validationThunk)
          .unwrap()
          .then(() =>
            dispatch(
              postBookingSpecialistsRequest({
                appointmentDate: appointmentDateForSpecialists,
                serviceIds,
              }),
            )
              .then(unwrapResult)
              .then(response => {
                applySpecialistsResponse(response.specialists ?? []);
              })
              .catch(() => {
                setList([]);
              }),
          )
          .catch((e: unknown) => {
            const msg =
              getThunkRejectionMessage(e) ??
              i18n.t('selectLocation:preOrderValidateFallback');
            errorToast(msg);
            navigation.goBack();
          });

        return;
      }

      console.log('[AllMasters] calling postBookingSpecialistsRequest', {
        appointmentDate: appointmentDateForSpecialists,
        serviceIds,
      });
      dispatch(
        postBookingSpecialistsRequest({
          appointmentDate: appointmentDateForSpecialists,
          serviceIds,
        }),
      )
        .then(unwrapResult)
        .then(response => {
          console.log('[AllMasters] specialists response:', response.specialists?.length, response.specialists);
          applySpecialistsResponse(response.specialists ?? []);
        })
        .catch(err => {
          console.log('[AllMasters] postBookingSpecialistsRequest error:', err);
        });
    }, [
      appointmentDate,
      browseMastersCatalogOnly,
      categories,
      currentOrder?.id,
      dispatch,
      editAppointmentDate,
      editServices,
      fromConfirmOrder,
      giftCardCodeFromRoute,
      isEdit,
      navigation,
      selectedCategory,
      selectedService,
      selectedSpecialist,
      selectedVisitSlots,
      serviceIds,
      currentOrder?.specialists,
    ]),
  );

  const loadMoreMasters = useCallback(() => {
    if (!browseMastersCatalogOnly || selectedCategory == null) {
      return;
    }
    if (mastersLoading || mastersLoadingMore || !mastersHasNextPage) {
      return;
    }

    const nextPage = (mastersPagination?.page ?? 1) + 1;
    setMastersLoadingMore(true);
    dispatch(
      getMastersByCategoryRequest({
        categoryId: selectedCategory,
        limit: DEFAULT_MASTERS_PAGE_SIZE,
        mode: 'append',
        page: nextPage,
      }),
    )
      .then(unwrapResult)
      .then(response => {
        setList(prev => {
          const map = new Map<number, Specialist>();
          for (const specialist of prev) {
            map.set(specialist.id, specialist);
          }

          for (const specialist of response.specialists ?? []) {
            map.set(specialist.id, specialist);
          }

          return Array.from(map.values());
        });
        setMastersPagination(response.pagination ?? mastersPagination);
      })
      .finally(() => setMastersLoadingMore(false));
  }, [
    browseMastersCatalogOnly,
    dispatch,
    mastersHasNextPage,
    mastersLoading,
    mastersLoadingMore,
    mastersPagination,
    selectedCategory,
  ]);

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

  const onEditContinuePressed = useCallback(async () => {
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

    const payloadSelection = resolveBookingPayloadSelectionWithFallback({
      appointmentDate: editAppointmentDate,
      selectedSpecialist,
      services: editServices,
      slots,
    });
    if (!payloadSelection || currentOrder?.id == null) {
      showToast('Unable to continue with current booking selection', 'warn');
      return;
    }

    setLoadingEditContinue(true);
    try {
      const date = payloadSelection.appointmentDates[0]?.trim();
      const pairs = payloadSelection.serviceIds.map((serviceId, index) => ({
        masterId: Number(payloadSelection.specialistIds[index]),
        serviceId,
      }));
      if (!date || pairs.length === 0) {
        showToast('Unable to continue with current booking selection', 'warn');
        return;
      }

      await dispatch(
        postBookingEditPrepareTicketRequest({
          bookingId: currentOrder.id,
          date,
          pairs,
        }),
      ).unwrap();

      navigation.navigate('SelectDateTime', {
        editFlowPrepareTicketOnContinue: true,
        goToSelectLocationOnContinue: true,
      });
    } catch (e) {
      const msg =
        getThunkRejectionMessage(e) ??
        (i18n.t('selectLocation:preOrderValidateFallback') as string);
      errorToast(msg);
    } finally {
      setLoadingEditContinue(false);
    }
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
    showToast,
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

    const orderedSlots = getOrderedSlotsForPayload(slots);
    let pairServiceIds: number[];
    let pairSpecialistIds: number[];
    if (
      selectedService &&
      selectedService.length > 0 &&
      slots.length === 1 &&
      getDistinctSpecialistCount(slots, selectedSpecialist) === 1
    ) {
      const sid = slots[0]!.specialistId;
      pairServiceIds = selectedService.map(s => s.id);
      pairSpecialistIds = pairServiceIds.map(() => sid);
    } else if (orderedSlots.length > 0) {
      pairServiceIds = orderedSlots.map(s => s.serviceId!);
      pairSpecialistIds = orderedSlots.map(s => s.specialistId);
    } else if (
      slots.length > 0 &&
      selectedService &&
      slots.length === selectedService.length
    ) {
      // Slots exist but lack serviceId (e.g. created in SelectDateTime before service was set). Assign by index.
      pairServiceIds = selectedService.map(s => s.id);
      pairSpecialistIds = slots.map(s => s.specialistId);
    } else {
      pairServiceIds = [];
      pairSpecialistIds = [];
    }

    if (pairServiceIds.length === 0 || pairSpecialistIds.length === 0) {
      return;
    }

    const slotsForDate = orderedSlots.length > 0 ? orderedSlots : slots;
    const resolvedDate =
      appointmentDate?.trim() ||
      slotsForDate
        .find(s => s.appointmentDate?.trim())
        ?.appointmentDate?.trim();

    // After Confirm Order → add services and/or masters, Redux may still hold the previous
    // appointment time. `fromConfirmOrder` covers "another master"; stack check covers
    // Confirm → AllServices (`fromAllServices` only) → AllMasters — always pick time again.
    const afterConfirmOrderInStack = stackContainsScreen(
      navigation as NavigationProp<ParamListBase>,
      'ConfirmOrder',
    );
    if (fromConfirmOrder || afterConfirmOrderInStack || !resolvedDate?.trim()) {
      navigation.navigate('SelectDateTime', {
        goToSelectLocationOnContinue: true,
        ...(fromConfirmOrder || afterConfirmOrderInStack
          ? {requireBookingValidateBeforeLocation: true}
          : {}),
      });
      return;
    }

    navigation.navigate('SelectLocation');
  }, [
    fromConfirmOrder,
    isAnonymous,
    isEdit,
    isContinueVisible,
    selectedService,
    slots,
    selectedSpecialist,
    appointmentDate,
    dispatch,
    navigation,
    showToast,
    tCommon,
  ]);

  const onMasterSelectAndReturn = useCallback(
    (specialist: Specialist) => {
      if (fromAllServices === true && serviceIds.length > 0) {
        navigation.goBack();
      } else {
        dispatch(setSelectedSpecialist(specialist));
        navigation.dispatch(
          StackActions.push('AllServices', {
            categoryId: undefined,
            masterFirst: true,
            masterIds: [specialist.id],
            ...allServicesClearEditFlowParams,
          }),
        );
      }
    },
    [dispatch, fromAllServices, navigation, serviceIds.length],
  );

  return {
    categories,
    editSlotsLoading,
    getSlotForSpecialist,
    isContinueVisible,
    isEdit,
    isEditContinueVisible,
    isGoToServicesVisible,
    list,
    loadingContinue,
    loadingEditContinue,
    onContinuePressed,
    onDismissWrongMasterModal,
    onEditContinuePressed,
    onGoToServicesPressed,
    onMasterSelectAndReturn,
    selectedCategory,
    selectedSpecialist,
    setSelectedCategory,
    loadMoreMasters,
    mastersHasNextPage,
    mastersLoading,
    mastersLoadingMore,
    toggleMaster,
    showCategoryPicker: browseMastersCatalogOnly,
    wrongMasterModalVisible,
    selectedVisitSlots: slots,
  };
};

export default useAllMastersController;
