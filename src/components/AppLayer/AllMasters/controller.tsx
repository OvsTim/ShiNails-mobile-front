import {useCallback, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getBookingSlotsRequest,
  postBookingSpecialistsRequest,
} from 'appRedux/thunks';
import {
  setEditAppointmentDate,
  setEditSelectedSpecialist,
} from 'appRedux/UserDataSlice.ts';
import dayjs from 'dayjs';

const useAllMastersController = () => {
  const dispatch = useAppDispatch();
  const isEdit = useAppSelector(state => state.data.isEdit);
  const editAppointmentDate = useAppSelector(
    state => state.data.editAppointmentDate,
  );
  const editServices = useAppSelector(state => state.data.editServices);
  const selectedService = useAppSelector(state =>
    isEdit ? state.data.editServices : state.data.selectedServices,
  );
  const [list, setList] = useState<Specialist[]>([]);
  const [editSlotsLoading, setEditSlotsLoading] = useState(false);
  const selectedSpecialist = useAppSelector(state =>
    isEdit ? state.data.editSelectedSpecialist : state.data.selectedSpecialist,
  );
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      if (!selectedService) {
        return;
      }

      dispatch(postBookingSpecialistsRequest(selectedService.map(it => it.id)))
        .then(unwrapResult)
        .then(response => {
          setList(response.specialists);
        });
    }, [dispatch, selectedService]),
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
          date: dayjs(editAppointmentDate).format('YYYY-MM-DD'),
          specialistId: specialist.id,
          totalDuration,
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
    [
      dispatch,
      editAppointmentDate,
      editServices,
      navigation,
    ],
  );

  const onContinuePressed = () => {
    navigation.navigate('SelectDateTime');
  };

  return {
    editSlotsLoading,
    isEdit,
    list,
    onContinuePressed,
    onEditMasterSelect,
    selectedSpecialist,
  };
};

export default useAllMastersController;
