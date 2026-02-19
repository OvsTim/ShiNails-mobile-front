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
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_STATE,
  );
  const navigation = useNavigation();
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );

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

  const onContinuePressed = () => {
    if (!selectedServices) return;

    if (selectedSpecialist) {
      navigation.navigate('SelectDateTime');
    } else {
      navigation.navigate('AllMasters');
    }
  };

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
    categories,
    onContinuePressed,
    selectedCategory,
    selectedServices,
    setSelectedCategory,
    services: returnedServices,
  };
};

export default useAllServicesController;
