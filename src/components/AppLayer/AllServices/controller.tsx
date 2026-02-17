import {useCallback, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Category} from 'api/types';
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

  const [selectedCategory, setSelectedCategory] = useState<number>(
    params.categoryId,
  );

  const serviceCategoryMap = useAppSelector(state =>
    state.data.serviceByCategoryMap
      ? state.data.serviceByCategoryMap
      : emptyMap,
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceByCategoryIdRequest(selectedCategory));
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

  return {
    categories,
    onContinuePressed,
    selectedCategory,
    selectedServices,
    setSelectedCategory,
    services:
      serviceCategoryMap &&
      selectedCategory &&
      serviceCategoryMap[selectedCategory]
        ? serviceCategoryMap[selectedCategory]
        : [],
  };
};

export default useAllServicesController;
