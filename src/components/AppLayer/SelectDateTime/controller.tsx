import {useCallback, useEffect, useRef, useState} from 'react';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  type NavigationProp,
  type ParamListBase,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import store from 'appRedux';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getBookingSlotsRequest, postBookingValidateRequest} from 'appRedux/thunks';
import {
  setAppointmentDate,
  setEditAppointmentDate,
  setSelectedVisitSlots,
  type VisitSlot,
} from 'appRedux/UserDataSlice.ts';
import {useToast} from 'context';
import dayjs from 'dayjs';
import {RootStackParamList} from 'navigation/paramList';
import {
  buildPairsForSlotsByDate,
  resolveBookingPayloadSelectionWithFallback,
  withAppointmentDateForAllSlots,
} from 'utils/bookingVisitSlots';
import i18n from 'utils/i18n';
import {stackContainsScreen} from 'utils/navigationStack';
import {screenLog} from 'utils/logging';
import {errorToast, getThunkRejectionMessage} from 'utils/toasts';

const useSelectDateTimeController = () => {
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const route = useRoute<{params?: RootStackParamList['SelectDateTime']}>();
  const forGroupBookingSpecialistId = route.params?.forGroupBookingSpecialistId;
  const goToSelectLocationOnContinue =
    route.params?.goToSelectLocationOnContinue === true;
  const requireBookingValidateBeforeLocation =
    route.params?.requireBookingValidateBeforeLocation === true;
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
  const navigation = useNavigation();
  const [selected, setSelected] = useState<Date>(new Date());
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(
    undefined,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [validatingContinue, setValidatingContinue] = useState(false);
  const skipClearSlotRef = useRef(false);
  const mountedRef = useRef(true);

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
      const pairs = buildPairsForSlotsByDate({
        selectedSpecialist,
        services: selectedService,
        slots: selectedVisitSlots,
        ...(isGroupBookingSlotMode && forGroupBookingSpecialistId != null
          ? {specialistIdOverride: Number(forGroupBookingSpecialistId)}
          : {}),
      });

      if (pairs.length === 0) {
        setSlots([]);
        setLoading(false);
        return () => {
          mountedRef.current = false;
        };
      }

      dispatch(
        getBookingSlotsRequest({
          pairs,
          date: dayjs(selected).format('YYYY-MM-DD'),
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
      isEdit,
      selectedSpecialist?.id,
      selectedVisitSlots,
      forGroupBookingSpecialistId,
      isGroupBookingSlotMode,
    ]),
  );

  const proceedToSelectLocationAfterIntermediateValidate = useCallback(async () => {
    const nav = navigation as NavigationProp<ParamListBase>;
    const shouldRunBookingValidate =
      requireBookingValidateBeforeLocation ||
      stackContainsScreen(nav, 'ConfirmOrder');
    if (!shouldRunBookingValidate) {
      navigation.navigate('SelectLocation');
      return;
    }

    setValidatingContinue(true);
    try {
      const st = store.getState();
      const payloadSelection = resolveBookingPayloadSelectionWithFallback({
        appointmentDate: st.data.appointmentDate,
        selectedSpecialist: st.data.selectedSpecialist,
        services: st.data.selectedServices,
        slots: st.data.selectedVisitSlots,
      });
      if (!payloadSelection) {
        screenLog.warn(
          'select-datetime pre-order skipped: payload unresolved',
          {
            appointmentDate: st.data.appointmentDate,
            selectedServicesCount: st.data.selectedServices?.length ?? 0,
            slotsCount: st.data.selectedVisitSlots?.length ?? 0,
          },
        );
        showToast('Unable to continue with current booking selection', 'warn');
        return;
      }

      await dispatch(
        postBookingValidateRequest({
          appointmentDates: payloadSelection.appointmentDates,
          serviceIds: payloadSelection.serviceIds,
          specialistIds: payloadSelection.specialistIds,
        }),
      ).unwrap();
      navigation.navigate('SelectLocation');
    } catch (error) {
      screenLog.warn('select-datetime pre-order failed', {error});
      const msg =
        getThunkRejectionMessage(error) ??
        (i18n.t('selectLocation:preOrderValidateFallback') as string);
      errorToast(msg);
    } finally {
      if (mountedRef.current) {
        setValidatingContinue(false);
      }
    }
  }, [
    dispatch,
    navigation,
    requireBookingValidateBeforeLocation,
    showToast,
  ]);

  const onContinuePressed = () => {
    if (!selectedSlot || validatingContinue) return;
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
            withAppointmentDateForAllSlots(selectedVisitSlots, dateStr),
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
      if (goToSelectLocationOnContinue) {
        void proceedToSelectLocationAfterIntermediateValidate();
      } else {
        navigation.goBack();
      }
    } else {
      dispatch(setAppointmentDate(dateStr));
      if (selectedVisitSlots?.length) {
        dispatch(
          setSelectedVisitSlots(
            withAppointmentDateForAllSlots(selectedVisitSlots, dateStr),
          ),
        );
      } else if (selectedSpecialist?.id != null) {
        const serviceId = selectedService?.[0]?.id;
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

      if (goToSelectLocationOnContinue) {
        void proceedToSelectLocationAfterIntermediateValidate();
      } else {
        navigation.goBack();
      }
    }
  };

  return {
    loading,
    validatingContinue,
    onContinuePressed,
    selected,
    selectedSlot,
    setSelected,
    setSelectedSlot,
    slots,
  };
};

export default useSelectDateTimeController;
