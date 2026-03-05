import {useCallback, useMemo, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Category, Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getServiceByCategoryIdRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';
import {RootStackParamList} from 'navigation/Navigator.tsx';

const EMPTY_STATE: Array<Category> = [];
const emptyMap: Record<number, any> = {};
const useAllServicesController = (
  params: RootStackParamList['AllServices'],
) => {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_STATE,
  );
  const navigation = useNavigation();
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const appointmentDate = useAppSelector(state => state.data.appointmentDate);

  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    params.categoryId,
  );
  const [loadingContinue, setLoadingContinue] = useState<boolean>(false);

  const serviceCategoryMap = useAppSelector(state =>
    state.data.serviceByCategoryMap
      ? state.data.serviceByCategoryMap
      : emptyMap,
  );
  const fullServices = useAppSelector(state => state.data.fullServices);

  useFocusEffect(
    useCallback(() => {
      if (selectedCategory)
        dispatch(getServiceByCategoryIdRequest({id: selectedCategory}));
      else dispatch(getServiceByCategoryIdRequest({id: undefined}));
    }, [dispatch, selectedCategory]),
  );

  const isNextVisible = Boolean(
    selectedServices?.length && appointmentDate,
  );

  const isContinueVisible = Boolean(
    selectedServices?.length && selectedSpecialist && appointmentDate,
  );

  const onDateRowPress = useCallback(() => {
    navigation.navigate('SelectDateTime');
  }, [navigation]);

  const onMasterRowPress = useCallback(() => {
    navigation.navigate('AllMasters', {fromAllServices: true});
  }, [navigation]);

  const onNextPressed = useCallback(() => {
    if (!selectedServices?.length || !appointmentDate) return;
    if (loadingContinue) return;

    setLoadingContinue(true);
    dispatch(
      postBookingValidateRequest({
        appointmentDate,
        serviceIds: selectedServices.map(it => it.id),
        ...(selectedSpecialist
          ? {specialistIds: [selectedSpecialist.id]}
          : {}),
      }),
    )
      .then(unwrapResult)
      .then(res => {
        if (res.success) {
          if (selectedSpecialist) {
            navigation.navigate('SelectDateTime');
          } else {
            navigation.navigate('AllMasters', {fromAllServices: true});
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoadingContinue(false));
  }, [
    dispatch,
    appointmentDate,
    selectedServices,
    selectedSpecialist,
    loadingContinue,
    navigation,
  ]);

  const onContinuePressed = useCallback(() => {
    if (!selectedServices?.length || !appointmentDate || !selectedSpecialist)
      return;

    if (loadingContinue) {
      return;
    }
    setLoadingContinue(true);
    dispatch(
      postBookingValidateRequest({
        appointmentDate,
        serviceIds: selectedServices.map(it => it.id),
        specialistIds: [selectedSpecialist.id],
      }),
    )
      .then(unwrapResult)
      .then(res => {
        if (res.success) {
          navigation.navigate('SelectLocation');
        }
      })
      .catch(e => {})
      .finally(() => setLoadingContinue(false));
  }, [
    dispatch,
    appointmentDate,
    selectedServices,
    selectedSpecialist,
    loadingContinue,
    navigation,
  ]);

  const returnedServices: Service[] = useMemo(() => {
    if (
      selectedCategory &&
      serviceCategoryMap &&
      serviceCategoryMap[selectedCategory]
    )
      return serviceCategoryMap[selectedCategory];
    else if (!selectedCategory && fullServices) {
      return fullServices;
    }

    return [];
  }, [selectedCategory, fullServices, serviceCategoryMap]);

  return {
    appointmentDate,
    categories,
    isContinueVisible,
    isNextVisible,
    onContinuePressed,
    onDateRowPress,
    onMasterRowPress,
    onNextPressed,
    selectedCategory,
    selectedServices,
    selectedSpecialist,
    setSelectedCategory,
    services: returnedServices,
    loadingContinue,
  };
};

export default useAllServicesController;
