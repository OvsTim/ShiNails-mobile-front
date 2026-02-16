import {useCallback, useEffect, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {setAppointmentDate} from 'appRedux/UserDataSlice.ts';
import {getBookingSlotsRequest} from 'appRedux/thunks';
import dayjs from 'dayjs';

const useSelectDateTimeController = () => {
  const dispatch = useAppDispatch();
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const selectedService = useAppSelector(state => state.data.selectedServices);
  const navigation = useNavigation();
  const [selected, setSelected] = useState<Date>(new Date());
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(
    undefined,
  );

  useEffect(() => {
    setSelectedSlot(undefined);
  }, [selected]);

  useFocusEffect(
    useCallback(() => {
      if (!selectedSpecialist || !selectedService) {
        return;
      }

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
        });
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
    dispatch(setAppointmentDate(dateStr));
    navigation.navigate('SelectLocation');
  };

  return {
    onContinuePressed,
    selected,
    selectedSlot,
    setSelected,
    setSelectedSlot,
    slots,
  };
};

export default useSelectDateTimeController;
