import {useCallback, useEffect, useRef, useState} from 'react';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getBookingSlotsRequest} from 'appRedux/thunks';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import {
  setAppointmentDate,
  setEditAppointmentDate,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import dayjs from 'dayjs';
import {RootStackParamList} from 'navigation/paramList';

const useSelectDateTimeController = () => {
  const dispatch = useAppDispatch();
  const route = useRoute<{params?: RootStackParamList['SelectDateTime']}>();
  const forGroupBookingSpecialistId = route.params?.forGroupBookingSpecialistId;
  const isGroupBookingSlotMode = forGroupBookingSpecialistId != null;

  const isEdit = useAppSelector(state => state.data.isEdit);
  const editAppointmentDate = useAppSelector(
    state => state.data.editAppointmentDate,
  );
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const appointmentDate = useAppSelector(state => state.data.appointmentDate);

  const selectedSpecialist = useAppSelector(state =>
    isEdit ? state.data.editSelectedSpecialist : state.data.selectedSpecialist,
  );
  const selectedService = useAppSelector(state =>
    isEdit ? state.data.editServices : state.data.selectedServices,
  );
  const currentOrder = useAppSelector(state => state.data.currentOrder);
  const navigation = useNavigation();
  const [selected, setSelected] = useState<Date>(new Date());
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(
    undefined,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const skipClearSlotRef = useRef(false);
  const mountedRef = useRef(true);

  const specialistIdForSlots = isGroupBookingSlotMode
    ? forGroupBookingSpecialistId != null
      ? Number(forGroupBookingSpecialistId)
      : undefined
    : selectedSpecialist?.id;

  useEffect(() => {
    if (skipClearSlotRef.current) {
      skipClearSlotRef.current = false;
      return;
    }

    setSelectedSlot(undefined);
  }, [selected]);

  useFocusEffect(
    useCallback(() => {
      if (isEdit && editAppointmentDate) {
        const editDate = dayjs(editAppointmentDate);
        if (editDate.isValid()) {
          skipClearSlotRef.current = true;
          setSelected(editDate.toDate());
          setSelectedSlot(editDate.format('HH:mm'));
        }
      }
    }, [isEdit, editAppointmentDate]),
  );

  useFocusEffect(
    useCallback(() => {
      if (isGroupBookingSlotMode && forGroupBookingSpecialistId != null) {
        const sid = Number(forGroupBookingSpecialistId);
        const existing = selectedVisitSlots?.find(
          s => Number(s.specialistId) === sid,
        );
        if (existing?.appointmentDate) {
          const d = dayjs(existing.appointmentDate);
          if (d.isValid()) {
            skipClearSlotRef.current = true;
            setSelected(d.toDate());
            setSelectedSlot(d.format('HH:mm'));
          }
        }
      }
    }, [
      forGroupBookingSpecialistId,
      isGroupBookingSlotMode,
      selectedVisitSlots,
    ]),
  );

  useFocusEffect(
    useCallback(() => {
      if (!isEdit && !isGroupBookingSlotMode && appointmentDate) {
        const d = dayjs(appointmentDate);
        if (d.isValid()) {
          skipClearSlotRef.current = true;
          setSelected(d.toDate());
          setSelectedSlot(d.format('HH:mm'));
        }
      }
    }, [isEdit, isGroupBookingSlotMode, appointmentDate]),
  );

  useFocusEffect(
    useCallback(() => {
      mountedRef.current = true;
      setLoading(true);
      const totalDuration = selectedService?.length
        ? selectedService.reduce((acc, it) => acc + (it.duration ?? 0), 0)
        : 60;
      const serviceIds = selectedService?.map(it => it.id);
      dispatch(
        getBookingSlotsRequest({
          totalDuration,
          date: dayjs(selected).format('YYYY-MM-DD'),
          specialistId: specialistIdForSlots ?? undefined,
          ...(serviceIds?.length ? {serviceIds} : {}),
          ...(isEdit && currentOrder?.id != null
            ? {appointmentId: currentOrder.id}
            : {}),
        }),
      )
        .then(unwrapResult)
        .then(res => {
          if (!mountedRef.current) return;
          setSlots(res.slots);
        })
        .finally(() => {
          if (mountedRef.current) setLoading(false);
        });
      return () => {
        mountedRef.current = false;
      };
    }, [
      dispatch,
      selected,
      selectedService,
      specialistIdForSlots,
      isEdit,
      currentOrder?.id,
    ]),
  );

  const onContinuePressed = () => {
    if (!selectedSlot) return;
    const [hourStr, minuteStr] = selectedSlot.split(':').map(s => s.trim());
    const hours = parseInt(hourStr ?? '0', 10);
    const minutes = parseInt(minuteStr ?? '0', 10);
    const date = new Date(selected.getTime());
    date.setHours(hours, minutes, 0, 0);
    const dateStr = date.toISOString().replace(/\.\d{3}Z$/, 'Z');
    if (isEdit) {
      dispatch(setEditAppointmentDate(dateStr));
      dispatch(setAppointmentDate(dateStr));
      if (selectedVisitSlots?.length) {
        dispatch(
          setSelectedVisitSlots(
            selectedVisitSlots.map(slot => ({
              ...slot,
              appointmentDate: dateStr,
            })),
          ),
        );
      }

      navigation.goBack();
    } else if (isGroupBookingSlotMode && forGroupBookingSpecialistId != null) {
      const specialistIdNum = Number(forGroupBookingSpecialistId);
      const existing = selectedVisitSlots ?? [];
      const existingSlot = existing.find(
        s => Number(s.specialistId) === specialistIdNum,
      );
      const updated: VisitSlot[] = existingSlot
        ? existing.map(s =>
            Number(s.specialistId) === specialistIdNum
              ? {...s, appointmentDate: dateStr}
              : s,
          )
        : [
            ...existing,
            {
              appointmentDate: dateStr,
              specialistId: specialistIdNum,
            },
          ];
      dispatch(setSelectedVisitSlots(updated));
      dispatch(setAppointmentDate(dateStr));
      navigation.goBack();
    } else {
      dispatch(setAppointmentDate(dateStr));
      if (selectedSpecialist?.id != null) {
        const existing = selectedVisitSlots?.find(
          s => s.specialistId === selectedSpecialist.id,
        );
        const serviceId =
          existing?.serviceId != null
            ? existing.serviceId
            : selectedService?.[0]?.id;
        dispatch(
          setSelectedVisitSlots([
            {
              appointmentDate: dateStr,
              specialistId: selectedSpecialist.id,
              ...(selectedSpecialist.name
                ? {specialistName: selectedSpecialist.name}
                : {}),
              ...(serviceId != null ? {serviceId} : {}),
            },
          ]),
        );
      }

      navigation.goBack();
    }
  };

  return {
    loading,
    onContinuePressed,
    selected,
    selectedSlot,
    setSelected,
    setSelectedSlot,
    slots,
  };
};

export default useSelectDateTimeController;
