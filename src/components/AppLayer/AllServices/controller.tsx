import {useCallback, useMemo, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Category, Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getServiceByCategoryIdRequest} from 'appRedux/thunks';
import {RootStackParamList} from 'navigation/Navigator.tsx';

const EMPTY_STATE: Array<Category> = [];
const emptyMap: Record<number, any> = {};
const useAllServicesController = (
  params: RootStackParamList['AllServices'],
) => {
  const dispatch = useAppDispatch();
  const isEdit = useAppSelector(state => state.data.isEdit);
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_STATE,
  );
  const navigation = useNavigation();
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const appointmentDate = useAppSelector(state => state.data.appointmentDate);
  const editServices = useAppSelector(state => state.data.editServices);
  const editSelectedSpecialist = useAppSelector(
    state => state.data.editSelectedSpecialist,
  );
  const editAppointmentDate = useAppSelector(
    state => state.data.editAppointmentDate,
  );

  const effectiveServices = isEdit ? editServices : selectedServices;
  const effectiveSpecialist = isEdit
    ? editSelectedSpecialist
    : selectedSpecialist;
  const effectiveDate = isEdit ? editAppointmentDate : appointmentDate;

  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    params.categoryId,
  );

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

  const isContinueVisible = Boolean(
    effectiveServices?.length && effectiveSpecialist && effectiveDate,
  );

  const onDateRowPress = useCallback(() => {
    // if (effectiveSpecialist) {
    navigation.navigate('SelectDateTime');
    // } else {
    //   navigation.navigate('AllMasters', {returnAfterMasterSelection: true});
    // }
  }, [navigation]);

  const onMasterRowPress = useCallback(() => {
    navigation.navigate('AllMasters', {fromAllServices: true});
  }, [navigation]);

  const onContinuePressed = useCallback(() => {
    if (!effectiveServices) return;

    if (effectiveSpecialist && effectiveDate) {
      navigation.navigate('SelectLocation');
    } else if (effectiveSpecialist) {
      navigation.navigate('SelectDateTime');
    } else {
      navigation.navigate('AllMasters', {fromAllServices: true});
    }
  }, [effectiveDate, effectiveServices, effectiveSpecialist, navigation]);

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
    effectiveDate,
    effectiveSpecialist,
    isContinueVisible,
    onContinuePressed,
    onDateRowPress,
    onMasterRowPress,
    selectedCategory,
    selectedServices,
    selectedSpecialist,
    setSelectedCategory,
    services: returnedServices,
  };
};

export default useAllServicesController;
