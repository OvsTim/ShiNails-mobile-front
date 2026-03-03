import {useCallback} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getServiceDetailRequest} from 'appRedux/thunks';
import {
  addEditService,
  addGroupBookingService,
  addService,
} from 'appRedux/UserDataSlice.ts';
import {RootStackParamList} from 'navigation/paramList.ts';

const useServiceDetailController = (
  params: RootStackParamList['ServiceDetail'],
) => {
  const forGroupBooking = params?.forGroupBooking === true;
  const dispatch = useAppDispatch();
  const service = useAppSelector(state =>
    state.data.serviceFullMap && state.data.serviceFullMap[params.id]
      ? state.data.serviceFullMap[params.id]
      : undefined,
  );
  const isEdit = useAppSelector(state => state.data.isEdit);
  const selectedServices = useAppSelector(state =>
    forGroupBooking
      ? state.data.groupBookingSelectedServices
      : isEdit
        ? state.data.editServices
        : state.data.selectedServices,
  );
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceDetailRequest(params.id));
    }, [dispatch, params.id]),
  );

  const isAlreadyAdded = (selectedServices || []).some(
    selectedService => selectedService.id === params.id,
  );

  const onBookPressed = () => {
    if (!service) {
      return;
    }

    if (isAlreadyAdded) {
      return;
    }

    if (forGroupBooking) {
      dispatch(addGroupBookingService(service));
      navigation.goBack();
      return;
    }

    if (isEdit) {
      dispatch(addEditService(service));
    } else {
      dispatch(addService(service));
    }

    navigation.goBack();
  };

  return {
    isAlreadyAdded,
    onBookPressed,
    service,
  };
};

export default useServiceDetailController;
