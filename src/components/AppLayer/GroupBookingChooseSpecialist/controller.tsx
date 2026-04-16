import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  type EventArg,
  type NavigationAction,
  type NavigationProp,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import type {RootState} from 'appRedux';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getBookingSlotsRequest,
  getMastersNearDateRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import {
  setAppointmentDate,
  setSelectedSpecialist,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import dayjs from 'dayjs';
import type {RootStackParamList} from 'navigation/paramList';
import {useStore} from 'react-redux';
import {
  isGroupBookingSpecialistContinueReady,
  resolveBookingPayloadSelectionWithFallback,
} from 'utils/bookingVisitSlots';
import i18n from 'utils/i18n';
import {stackContainsScreen} from 'utils/navigationStack';
import {errorToast, getThunkRejectionMessage} from 'utils/toasts';

const GROUP_BOOKING_MASTERS_NEAR_DATE_LIMIT = 20;

/** Build ISO instant from calendar day + HH:mm (local). */
const toAppointmentIso = (dateYmd: string, timeHHmm: string): string => {
  const [y, m, d] = dateYmd.split('-').map(Number);
  const [hh, mm] = timeHHmm.split(':').map(s => parseInt(s.trim(), 10));
  const date = new Date(
    y ?? 1970,
    (m ?? 1) - 1,
    d ?? 1,
    Number.isFinite(hh) ? hh : 0,
    Number.isFinite(mm) ? mm : 0,
    0,
    0,
  );
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

export type SpecialistSlotState = {
  loading: boolean;
  /** Day used for get-time-by-date (nearDate from API). */
  displayDateYmd: string;
  slots: string[];
};

const useGroupBookingChooseSpecialistController = () => {
  const dispatch = useAppDispatch();
  const reduxStore = useStore<RootState>();
  const navigation = useNavigation();
  const route =
    useRoute<RouteProp<RootStackParamList, 'GroupBookingChooseSpecialist'>>();
  const fromConfirmOrder = route.params?.fromConfirmOrder === true;
  const giftCardCodeFromRoute =
    route.params?.giftCardCode != null &&
    String(route.params.giftCardCode).trim() !== ''
      ? String(route.params.giftCardCode).trim()
      : undefined;

  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedVisitSlotsPersisted = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const selectedSpecialistPersisted = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const appointmentDatePersisted = useAppSelector(
    state => state.data.appointmentDate,
  );
  const [draftSlots, setDraftSlots] = useState<VisitSlot[]>(
    selectedVisitSlotsPersisted ?? [],
  );
  const [draftSpecialist, setDraftSpecialist] = useState<
    RootState['data']['selectedSpecialist']
  >(selectedSpecialistPersisted);
  const [draftAppointmentDate, setDraftAppointmentDate] = useState<
    string | undefined
  >(appointmentDatePersisted);

  const [list, setList] = useState<Specialist[]>([]);
  const [nearDateBySpecialistId, setNearDateBySpecialistId] = useState<
    Record<number, string>
  >({});
  const [mastersPagination, setMastersPagination] = useState<{
    limit: number;
    page: number;
    total: number;
    totalPages: number;
  }>();
  const [mastersLoading, setMastersLoading] = useState(false);
  const [mastersLoadingMore, setMastersLoadingMore] = useState(false);
  const [loadingContinue, setLoadingContinue] = useState(false);
  const [warningModalVisible, setWarningModalVisible] = useState(false);

  const [slotCache, setSlotCache] = useState<
    Record<number, SpecialistSlotState>
  >({});
  const slotCacheRef = useRef(slotCache);
  const slotsRef = useRef<VisitSlot[]>([]);
  const nearDateMapRef = useRef(nearDateBySpecialistId);
  useLayoutEffect(() => {
    slotCacheRef.current = slotCache;
  }, [slotCache]);
  useLayoutEffect(() => {
    nearDateMapRef.current = nearDateBySpecialistId;
  }, [nearDateBySpecialistId]);

  const slots = useMemo(() => draftSlots, [draftSlots]);

  useEffect(() => {
    setDraftSlots(selectedVisitSlotsPersisted ?? []);
  }, [selectedVisitSlotsPersisted]);

  useEffect(() => {
    setDraftSpecialist(selectedSpecialistPersisted);
  }, [selectedSpecialistPersisted]);

  useEffect(() => {
    setDraftAppointmentDate(appointmentDatePersisted);
  }, [appointmentDatePersisted]);

  useEffect(() => {
    slotsRef.current = slots;
  }, [slots]);

  const fetchSeq = useRef<Record<number, number>>({});
  const initialFetchDone = useRef<Set<number>>(new Set());

  const serviceIds = useMemo(
    () => selectedServices?.map(it => it.id) ?? [],
    [selectedServices],
  );

  const mastersHasNextPage = useMemo(
    () => (mastersPagination?.page ?? 1) < (mastersPagination?.totalPages ?? 1),
    [mastersPagination],
  );

  /** After successful validate+list for `fromConfirmOrder`, skip re-running on re-focus (same route) so changing master does not re-validate and goBack. */
  const fromConfirmBootstrapRouteKeyRef = useRef<string | null>(null);

  const applySpecialistsResponse = useCallback(
    (specialists: Specialist[]) => {
      setList(specialists);
      const ids = new Set(specialists.map(s => s.id));
      const currentSlots = slotsRef.current ?? [];
      const filtered =
        currentSlots.filter(
          s => s.specialistId != null && ids.has(Number(s.specialistId)),
        );
      if (filtered.length !== currentSlots.length) {
        setDraftSlots(filtered);
        if (filtered.length === 0) {
          setDraftSpecialist(undefined);
          setDraftAppointmentDate(undefined);
        }
      }
    },
    [],
  );

  useFocusEffect(
    useCallback(() => {
      if (serviceIds.length === 0) {
        setList([]);
        setNearDateBySpecialistId({});
        setMastersPagination(undefined);
        return undefined;
      }

      if (fromConfirmOrder) {
        if (fromConfirmBootstrapRouteKeyRef.current === route.key) {
          return undefined;
        }

        const st = reduxStore.getState();
        const payloadSelection = resolveBookingPayloadSelectionWithFallback({
          appointmentDate: st.data.appointmentDate,
          selectedSpecialist: st.data.selectedSpecialist,
          services: st.data.selectedServices,
          slots: st.data.selectedVisitSlots,
        });
        if (!payloadSelection) {
          errorToast(
            i18n.t('selectLocation:preOrderValidateFallback') as string,
          );
          navigation.goBack();
          return undefined;
        }

        setMastersLoading(true);
        dispatch(
          postBookingValidateRequest({
            appointmentDates: payloadSelection.appointmentDates,
            serviceIds: payloadSelection.serviceIds,
            specialistIds: payloadSelection.specialistIds,
            ...(giftCardCodeFromRoute != null
              ? {giftCardCode: giftCardCodeFromRoute}
              : {}),
          }),
        )
          .unwrap()
          .then(() =>
            dispatch(
              getMastersNearDateRequest({
                serviceIds,
                limit: GROUP_BOOKING_MASTERS_NEAR_DATE_LIMIT,
                page: 1,
              }),
            ).then(unwrapResult),
          )
          .then(response => {
            fromConfirmBootstrapRouteKeyRef.current = route.key;
            applySpecialistsResponse(response.specialists ?? []);
            setNearDateBySpecialistId(response.nearDateBySpecialistId);
            setMastersPagination(response.pagination);
          })
          .catch((e: unknown) => {
            const msg =
              getThunkRejectionMessage(e) ??
              (i18n.t('selectLocation:preOrderValidateFallback') as string);
            errorToast(msg);
            navigation.goBack();
          })
          .finally(() => setMastersLoading(false));

        return undefined;
      }

      setMastersLoading(true);
      dispatch(
        getMastersNearDateRequest({
          serviceIds,
          limit: GROUP_BOOKING_MASTERS_NEAR_DATE_LIMIT,
          page: 1,
        }),
      )
        .then(unwrapResult)
        .then(response => {
          applySpecialistsResponse(response.specialists ?? []);
          setNearDateBySpecialistId(response.nearDateBySpecialistId);
          setMastersPagination(response.pagination);
        })
        .catch(() => {
          setList([]);
          setNearDateBySpecialistId({});
          setMastersPagination(undefined);
        })
        .finally(() => setMastersLoading(false));

      return undefined;
    }, [
      applySpecialistsResponse,
      dispatch,
      fromConfirmOrder,
      giftCardCodeFromRoute,
      navigation,
      reduxStore,
      route.key,
      serviceIds,
    ]),
  );

  const loadMoreMasters = useCallback(() => {
    if (mastersLoading || mastersLoadingMore || !mastersHasNextPage) {
      return;
    }

    if (serviceIds.length === 0) return;

    const nextPage = (mastersPagination?.page ?? 1) + 1;
    setMastersLoadingMore(true);
    dispatch(
      getMastersNearDateRequest({
        serviceIds,
        limit: GROUP_BOOKING_MASTERS_NEAR_DATE_LIMIT,
        page: nextPage,
      }),
    )
      .then(unwrapResult)
      .then(response => {
        setList(prev => {
          const map = new Map<number, Specialist>();
          for (const s of prev) {
            map.set(s.id, s);
          }

          for (const s of response.specialists ?? []) {
            map.set(s.id, s);
          }

          return Array.from(map.values());
        });
        setNearDateBySpecialistId(prev => ({
          ...prev,
          ...response.nearDateBySpecialistId,
        }));
        setMastersPagination(response.pagination);
      })
      .finally(() => setMastersLoadingMore(false));
  }, [
    dispatch,
    mastersHasNextPage,
    mastersLoading,
    mastersLoadingMore,
    mastersPagination,
    serviceIds,
  ]);

  const pairsForSpecialist = useCallback(
    (specialistId: number) => {
      const rows = slots.filter(
        s => s.specialistId != null && Number(s.specialistId) === specialistId,
      );
      return rows
        .filter(s => s.serviceId != null)
        .map(s => ({
          masterId: specialistId,
          serviceId: s.serviceId as number,
        }));
    },
    [slots],
  );

  const runFetchForSpecialist = useCallback(
    async (
      specialistId: number,
      targetDateYmd: string,
    ): Promise<{dateYmd: string; slots: string[]}> => {
      const pairs = pairsForSpecialist(specialistId);
      if (pairs.length === 0) {
        return {dateYmd: targetDateYmd, slots: []};
      }

      const res = await dispatch(
        getBookingSlotsRequest({pairs, date: targetDateYmd}),
      ).then(unwrapResult);
      return {dateYmd: targetDateYmd, slots: res.slots ?? []};
    },
    [dispatch, pairsForSpecialist],
  );

  const loadSlotsInitial = useCallback(
    async (specialistId: number, nearDateYmd: string) => {
      const seq = (fetchSeq.current[specialistId] ?? 0) + 1;
      fetchSeq.current[specialistId] = seq;

      const dateYmd =
        nearDateYmd.trim() !== '' ? nearDateYmd : dayjs().format('YYYY-MM-DD');

      setSlotCache(prev => ({
        ...prev,
        [specialistId]: {
          displayDateYmd: dateYmd,
          loading: true,
          slots: prev[specialistId]?.slots ?? [],
        },
      }));

      let result = {dateYmd, slots: [] as string[]};
      try {
        result = await runFetchForSpecialist(specialistId, dateYmd);
      } catch {
        result = {dateYmd, slots: []};
      }

      if (fetchSeq.current[specialistId] !== seq) {
        return;
      }

      setSlotCache(prev => ({
        ...prev,
        [specialistId]: {
          displayDateYmd: result.dateYmd,
          loading: false,
          slots: result.slots,
        },
      }));
    },
    [runFetchForSpecialist],
  );

  const selectSlotTime = useCallback(
    (specialistId: number, timeHHmm: string, dateYmd: string) => {
      const dateStr = toAppointmentIso(dateYmd, timeHHmm);
      const next = slots.map(s =>
        s.specialistId != null && Number(s.specialistId) === specialistId
          ? {...s, appointmentDate: dateStr}
          : s,
      );
      setDraftSlots(next);
      setDraftAppointmentDate(dateStr);
    },
    [slots],
  );

  useEffect(() => {
    const ids = new Set(
      slots
        .map(s => s.specialistId)
        .filter((id): id is number => id != null && Number.isFinite(Number(id)))
        .map(id => Number(id)),
    );
    for (const id of initialFetchDone.current) {
      if (!ids.has(id)) {
        initialFetchDone.current.delete(id);
      }
    }

    for (const specialistId of ids) {
      if (pairsForSpecialist(specialistId).length === 0) continue;
      if (initialFetchDone.current.has(specialistId)) continue;
      initialFetchDone.current.add(specialistId);
      const nearYmd =
        nearDateMapRef.current[specialistId] ?? dayjs().format('YYYY-MM-DD');
      loadSlotsInitial(specialistId, nearYmd).catch(() => {});
    }
  }, [slots, pairsForSpecialist, loadSlotsInitial]);

  const clearCacheForSpecialist = useCallback((specialistId: number) => {
    fetchSeq.current[specialistId] = (fetchSeq.current[specialistId] ?? 0) + 1;
    setSlotCache(prev => {
      const next = {...prev};
      delete next[specialistId];
      return next;
    });
  }, []);

  const selectSpecialist = useCallback(
    (specialist: Specialist) => {
      const requiredIds = selectedServices?.map(s => s.id) ?? [];
      if (requiredIds.length === 0) return;

      const ordered = [...requiredIds].sort((a, b) => a - b);
      const slotServiceIds = slots
        .map(s => s.serviceId)
        .filter((id): id is number => id != null)
        .sort((a, b) => a - b);
      const sameMaster =
        slots.length > 0 &&
        slots.every(s => Number(s.specialistId) === specialist.id);
      const sameShape =
        ordered.length === slotServiceIds.length &&
        ordered.every((id, i) => id === slotServiceIds[i]);

      if (sameMaster && sameShape) {
        for (const s of slots) {
          if (s.specialistId != null) {
            clearCacheForSpecialist(Number(s.specialistId));
          }
        }

        initialFetchDone.current.clear();
        setSlotCache({});
        setDraftSlots([]);
        setDraftSpecialist(undefined);
        setDraftAppointmentDate(undefined);
        return;
      }

      for (const s of slots) {
        const sid = s.specialistId != null ? Number(s.specialistId) : NaN;
        if (Number.isFinite(sid) && sid !== specialist.id) {
          fetchSeq.current[sid] = (fetchSeq.current[sid] ?? 0) + 1;
          initialFetchDone.current.delete(sid);
        }
      }

      initialFetchDone.current.delete(specialist.id);
      setSlotCache(prev => {
        const next = {...prev};
        delete next[specialist.id];
        return next;
      });

      const newSlots: VisitSlot[] = requiredIds.map(serviceId => ({
        serviceId,
        appointmentDate: '',
        specialistId: specialist.id,
        specialistName: specialist.name,
      }));
      setDraftSlots(newSlots);
      setDraftSpecialist(specialist);
      setDraftAppointmentDate(undefined);
    },
    [clearCacheForSpecialist, selectedServices, slots],
  );

  const allSlotsHaveDate =
    slots.length > 0 && slots.every(s => s.appointmentDate?.trim() !== '');

  const isContinueVisible = useMemo(
    () =>
      isGroupBookingSpecialistContinueReady(
        slots,
        selectedServices,
        draftSpecialist,
      ),
    [slots, selectedServices, draftSpecialist],
  );

  const firstMissingDateIndex = useMemo(() => {
    const slotWithoutDate = slots.find(s => !s.appointmentDate?.trim());
    if (!slotWithoutDate) return -1;
    return list.findIndex(sp => sp.id === slotWithoutDate.specialistId);
  }, [slots, list]);

  const getSlotForSpecialist = useCallback(
    (specialistId: number) => slots.find(s => s.specialistId === specialistId),
    [slots],
  );

  const getSlotStateForSpecialist = useCallback(
    (specialistId: number) => slotCache[specialistId],
    [slotCache],
  );

  const onDismissWarningModal = useCallback(
    () => setWarningModalVisible(false),
    [],
  );

  const commitDraftToStore = useCallback(() => {
    dispatch(setSelectedVisitSlots(slots.length > 0 ? slots : undefined));
    dispatch(setSelectedSpecialist(draftSpecialist ?? undefined));
    dispatch(setAppointmentDate(draftAppointmentDate));
  }, [dispatch, draftAppointmentDate, draftSpecialist, slots]);

  useEffect(() => {
    const sub = navigation.addListener(
      'beforeRemove',
      (e: EventArg<'beforeRemove', true, {action: NavigationAction}>) => {
        if (e.data.action.type === 'GO_BACK') {
          setDraftSlots(selectedVisitSlotsPersisted ?? []);
          setDraftSpecialist(selectedSpecialistPersisted);
          setDraftAppointmentDate(appointmentDatePersisted);
        }
      },
    );

    return sub;
  }, [
    appointmentDatePersisted,
    navigation,
    selectedSpecialistPersisted,
    selectedVisitSlotsPersisted,
  ]);

  const onContinuePressed = useCallback(async () => {
    if (!isContinueVisible || !selectedServices?.length || loadingContinue) {
      return;
    }

    if (!allSlotsHaveDate) {
      setWarningModalVisible(true);
      return;
    }

    const afterConfirm =
      fromConfirmOrder ||
      stackContainsScreen(
        navigation as NavigationProp<ParamListBase>,
        'ConfirmOrder',
      );

    if (!afterConfirm) {
      commitDraftToStore();
      navigation.navigate('SelectLocation');
      return;
    }

    setLoadingContinue(true);
    try {
      const payloadSelection = resolveBookingPayloadSelectionWithFallback({
        appointmentDate: draftAppointmentDate,
        selectedSpecialist: draftSpecialist,
        slots,
        services: selectedServices,
      });
      if (!payloadSelection) {
        errorToast(i18n.t('selectLocation:preOrderValidateFallback') as string);
        return;
      }

      await dispatch(
        postBookingValidateRequest({
          appointmentDates: payloadSelection.appointmentDates,
          serviceIds: payloadSelection.serviceIds,
          specialistIds: payloadSelection.specialistIds,
          ...(giftCardCodeFromRoute != null
            ? {giftCardCode: giftCardCodeFromRoute}
            : {}),
        }),
      ).unwrap();

      commitDraftToStore();
      navigation.navigate('SelectLocation');
    } catch (e: unknown) {
      const msg =
        getThunkRejectionMessage(e) ??
        (i18n.t('selectLocation:preOrderValidateFallback') as string);
      errorToast(msg);
    } finally {
      setLoadingContinue(false);
    }
  }, [
    allSlotsHaveDate,
    commitDraftToStore,
    draftAppointmentDate,
    draftSpecialist,
    fromConfirmOrder,
    giftCardCodeFromRoute,
    isContinueVisible,
    loadingContinue,
    navigation,
    selectedServices,
    slots,
    dispatch,
  ]);

  return {
    firstMissingDateIndex,
    getSlotForSpecialist,
    getSlotStateForSpecialist,
    isContinueVisible,
    list,
    loadMoreMasters,
    loadingContinue,
    mastersHasNextPage,
    mastersLoading,
    mastersLoadingMore,
    nearDateBySpecialistId,
    onContinuePressed,
    onDismissWarningModal,
    selectSlotTime,
    selectSpecialist,
    warningModalVisible,
  };
};

export default useGroupBookingChooseSpecialistController;
