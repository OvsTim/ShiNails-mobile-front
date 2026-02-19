import {useCallback, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {postBookingSpecialistsRequest} from 'appRedux/thunks';

const useAllMastersController = () => {
  const dispatch = useAppDispatch();
  const isEdit = useAppSelector(state => state.data.isEdit);
  const selectedService = useAppSelector(state =>
    isEdit ? state.data.editServices : state.data.selectedServices,
  );
  const [list, setList] = useState<Specialist[]>([]);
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

  const onContinuePressed = () => {
    navigation.navigate('SelectDateTime');
  };

  return {
    list,
    onContinuePressed,
    selectedSpecialist,
  };
};

export default useAllMastersController;
