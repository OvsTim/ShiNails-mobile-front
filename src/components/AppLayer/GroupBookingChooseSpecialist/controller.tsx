import {useCallback, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {postBookingSpecialistsRequest} from 'appRedux/thunks';

const useGroupBookingChooseSpecialistController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const selectedServices = useAppSelector(
    state => state.data.selectedServices,
  );
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const [list, setList] = useState<Specialist[]>([]);

  useFocusEffect(
    useCallback(() => {
      const serviceIds = selectedServices
        ? selectedServices.map(it => it.id)
        : [];
      dispatch(postBookingSpecialistsRequest(serviceIds))
        .then(unwrapResult)
        .then(response => {
          setList(response.specialists);
        });
    }, [dispatch, selectedServices]),
  );

  const isContinueVisible = selectedSpecialist != null;

  const onContinuePressed = useCallback(() => {
    // Navigate back to Reserve tab (placeholder; future: confirm/date step)
    navigation.navigate('TabStack', {screen: 'Reserve'});
  }, [navigation]);

  return {
    isContinueVisible,
    list,
    onContinuePressed,
  };
};

export default useGroupBookingChooseSpecialistController;
