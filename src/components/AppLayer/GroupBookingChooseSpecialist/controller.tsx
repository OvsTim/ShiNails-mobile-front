import {useCallback, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {postBookingSpecialistsRequest} from 'appRedux/thunks';

const useGroupBookingChooseSpecialistController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const groupBookingSelectedServices = useAppSelector(
    state => state.data.groupBookingSelectedServices,
  );
  const groupBookingSelectedSpecialists = useAppSelector(
    state => state.data.groupBookingSelectedSpecialists ?? [],
  );
  const [list, setList] = useState<Specialist[]>([]);

  useFocusEffect(
    useCallback(() => {
      const serviceIds = groupBookingSelectedServices
        ? groupBookingSelectedServices.map(it => it.id)
        : [];
      dispatch(postBookingSpecialistsRequest(serviceIds))
        .then(unwrapResult)
        .then(response => {
          setList(response.specialists);
        });
    }, [dispatch, groupBookingSelectedServices]),
  );

  const isContinueVisible = groupBookingSelectedSpecialists.length > 0;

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
