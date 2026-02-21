import {useCallback, useEffect, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getBookingSlotsRequest} from 'appRedux/thunks';
import {
  setAppointmentDate,
  setEditAppointmentDate,
} from 'appRedux/UserDataSlice.ts';
import dayjs from 'dayjs';

const useSelectDateTimeController = () => {
  const dispatch = useAppDispatch();
  const isEdit = useAppSelector(state => state.data.isEdit);
  const editAppointmentDate = useAppSelector(
    state => state.data.editAppointmentDate,
  );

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

  useEffect(() => {
    setSelectedSlot(undefined);
  }, [selected]);

  useFocusEffect(
    useCallback(() => {
      if (isEdit && editAppointmentDate) {
        const editDate = dayjs(editAppointmentDate);
        if (editDate.isValid()) {
          setSelected(editDate.toDate());
          setSelectedSlot(editDate.format('HH:mm'));
        }
      }
    }, [isEdit, editAppointmentDate]),
  );

  useFocusEffect(
    useCallback(() => {
      if (!selectedSpecialist || !selectedService) {
        return;
      }

      setLoading(true);
      dispatch(
        getBookingSlotsRequest({
          date: dayjs(selected).format('YYYY-MM-DD'),
          specialistId: selectedSpecialist.id,
          totalDuration: selectedService
            .map(it => it.duration)
            .reduce(
              (accumulator, currentValue) => accumulator + currentValue,
              0,
            ),
        }),
      )
        .then(unwrapResult)
        .then(res => {
          setSlots(res.slots);
        })
        .finally(() => setLoading(false));
    }, [dispatch, selected, selectedService, selectedSpecialist]),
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
      navigation.goBack();
    } else {
      dispatch(setAppointmentDate(dateStr));
      navigation.navigate('SelectLocation');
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
