import {useCallback} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getServiceByCategoryIdRequest} from 'appRedux/thunks';

const useGroupBookingAdditionalServicesController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const groupBookingSelectedServices = useAppSelector(
    state => state.data.groupBookingSelectedServices,
  );
  const fullServices = useAppSelector(state => state.data.fullServices);

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceByCategoryIdRequest({id: undefined}));
    }, [dispatch]),
  );

  const services: Service[] = fullServices ?? [];

  const isContinueVisible = Boolean(
    groupBookingSelectedServices && groupBookingSelectedServices.length > 0,
  );

  const onContinuePressed = useCallback(() => {
    if (!isContinueVisible) return;
    navigation.navigate('GroupBookingChooseSpecialist');
  }, [isContinueVisible, navigation]);

  return {
    isContinueVisible,
    onContinuePressed,
    services,
  };
};

export default useGroupBookingAdditionalServicesController;
