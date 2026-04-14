import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getBookingSlotsRequest, postBookingSpecialistsRequest} from 'appRedux/thunks';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import {
  getOrderedSlotsForPayload,
  setAppointmentDate,
  setSelectedSpecialist,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import dayjs from 'dayjs';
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

/** Build ISO instant from calendar day + HH:mm (local). */
function toAppointmentIso(dateYmd: string, timeHHmm: string): string {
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
}

export type SpecialistSlotState = {
  loading: boolean;
  /** Day currently shown in the chip row */
  displayDateYmd: string;
  slots: string[];
};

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
  /** Per selected specialist: availability for get-time-by-date */
  const [slotCache, setSlotCache] = useState<
    Record<number, SpecialistSlotState>
  >({});
  const slotCacheRef = useRef(slotCache);
  const slotsRef = useRef(slots);
  useLayoutEffect(() => {
    slotCacheRef.current = slotCache;
  }, [slotCache]);
  useLayoutEffect(() => {
    slotsRef.current = slots;
  }, [slots]);
  const fetchSeq = useRef<Record<number, number>>({});
  const initialFetchDone = useRef<Set<number>>(new Set());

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

  const pairsForSpecialist = useCallback(
    (specialistId: number) => {
      const rows = slots.filter(
        s => s.specialistId != null && Number(s.specialistId) === specialistId,
      );
      return rows
        .filter(s => s.serviceId != null)
        .map(s => ({
          serviceId: s.serviceId as number,
          masterId: specialistId,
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
        getBookingSlotsRequest({date: targetDateYmd, pairs}),
      ).then(unwrapResult);
      return {dateYmd: targetDateYmd, slots: res.slots ?? []};
    },
    [dispatch, pairsForSpecialist],
  );

  const loadSlotsInitial = useCallback(
    async (specialistId: number) => {
      const seq = (fetchSeq.current[specialistId] ?? 0) + 1;
      fetchSeq.current[specialistId] = seq;

      setSlotCache(prev => ({
        ...prev,
        [specialistId]: {
          loading: true,
          displayDateYmd: dayjs().format('YYYY-MM-DD'),
          slots: prev[specialistId]?.slots ?? [],
        },
      }));

      const todayYmd = dayjs().format('YYYY-MM-DD');
      const tomorrowYmd = dayjs().add(1, 'day').format('YYYY-MM-DD');

      let result = {dateYmd: todayYmd, slots: [] as string[]};
      try {
        result = await runFetchForSpecialist(specialistId, todayYmd);
        if (result.slots.length === 0) {
          result = await runFetchForSpecialist(specialistId, tomorrowYmd);
        }
      } catch {
        result = {dateYmd: todayYmd, slots: []};
      }

      if (fetchSeq.current[specialistId] !== seq) {
        return;
      }

      setSlotCache(prev => ({
        ...prev,
        [specialistId]: {
          loading: false,
          displayDateYmd: result.dateYmd,
          slots: result.slots,
        },
      }));
    },
    [runFetchForSpecialist],
  );

  const onOtherTime = useCallback(
    async (specialistId: number) => {
      const entry = slotCacheRef.current[specialistId];
      if (!entry || entry.loading) return;

      const todayYmd = dayjs().format('YYYY-MM-DD');
      const tomorrowYmd = dayjs().add(1, 'day').format('YYYY-MM-DD');
      const otherYmd =
        entry.displayDateYmd === todayYmd ? tomorrowYmd : todayYmd;

      const seq = (fetchSeq.current[specialistId] ?? 0) + 1;
      fetchSeq.current[specialistId] = seq;

      setSlotCache(prev => ({
        ...prev,
        [specialistId]: {
          ...prev[specialistId]!,
          loading: true,
        },
      }));

      let result = {dateYmd: otherYmd, slots: [] as string[]};
      try {
        result = await runFetchForSpecialist(specialistId, otherYmd);
      } catch {
        result = {dateYmd: otherYmd, slots: []};
      }

      if (fetchSeq.current[specialistId] !== seq) {
        return;
      }

      setSlotCache(prev => ({
        ...prev,
        [specialistId]: {
          loading: false,
          displayDateYmd: result.dateYmd,
          slots: result.slots,
        },
      }));

      const currentSlots = slotsRef.current;
      const rows = currentSlots.filter(
        s => s.specialistId != null && Number(s.specialistId) === specialistId,
      );
      if (rows.length === 0) return;

      const stillValid = rows.some(s => {
        const t = s.appointmentDate?.trim();
        if (!t) return true;
        const d = dayjs(t);
        return d.isValid() && d.format('YYYY-MM-DD') === result.dateYmd;
      });
      if (stillValid) return;

      const cleared = currentSlots.map(s =>
        Number(s.specialistId) === specialistId
          ? {...s, appointmentDate: ''}
          : s,
      );
      dispatch(setSelectedVisitSlots(cleared.length ? cleared : undefined));
      if (cleared.length === 0) {
        dispatch(setAppointmentDate(undefined));
      }
    },
    [dispatch, runFetchForSpecialist],
  );

  const selectSlotTime = useCallback(
    (specialistId: number, timeHHmm: string, dateYmd: string) => {
      const dateStr = toAppointmentIso(dateYmd, timeHHmm);
      const next = slots.map(s =>
        s.specialistId != null && Number(s.specialistId) === specialistId
          ? {...s, appointmentDate: dateStr}
          : s,
      );
      dispatch(setSelectedVisitSlots(next.length ? next : undefined));
      dispatch(setAppointmentDate(dateStr));
    },
    [dispatch, slots],
  );

  /** When slots gain a specialist row, load availability */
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
      void loadSlotsInitial(specialistId);
    }
  }, [slots, pairsForSpecialist, loadSlotsInitial]);

  const clearCacheForSpecialist = useCallback((specialistId: number) => {
    fetchSeq.current[specialistId] =
      (fetchSeq.current[specialistId] ?? 0) + 1;
    setSlotCache(prev => {
      const next = {...prev};
      delete next[specialistId];
      return next;
    });
  }, []);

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
        clearCacheForSpecialist(specialist.id);
        initialFetchDone.current.delete(specialist.id);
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
            appointmentDate: '',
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
    [clearCacheForSpecialist, dispatch, remainingServiceIds, requiredServiceIds.length, slots],
  );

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
      specialistIds = serviceIds.map(() => sid!);
    } else if (orderedSlots.length > 0) {
      serviceIds = orderedSlots.map(s => s.serviceId!);
      specialistIds = orderedSlots.map(s => s.specialistId!);
    } else if (
      slots.length > 0 &&
      selectedServices &&
      slots.length === selectedServices.length
    ) {
      serviceIds = selectedServices.map(s => s.id);
      specialistIds = slots.map(s => s.specialistId!);
    } else {
      serviceIds = [];
      specialistIds = [];
    }

    if (serviceIds.length === 0 || specialistIds.length === 0) {
      setLoadingContinue(false);
      return;
    }

    // Pre-order validation deferred: slot availability was validated via
    // get-time-by-date when the user picked a time. SelectLocation may still
    // call postBookingValidate — see booking API / buildPairsFromLegacyPayload
    // if per-slot times diverge.
    navigation.navigate('SelectLocation');
    setLoadingContinue(false);
  }, [
    allSlotsHaveDate,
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
    getSlotStateForSpecialist,
    isContinueVisible,
    list,
    loadingContinue,
    onContinuePressed,
    onDismissWarningModal,
    onOtherTime,
    selectSlotTime,
    toggleSpecialist,
    warningModalVisible,
  };
};

export default useGroupBookingChooseSpecialistController;
