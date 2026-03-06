import {useCallback, useMemo, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Category, Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getCategoriesRequest,
  getServiceByCategoryIdRequest,
} from 'appRedux/thunks';
import {
  setAppointmentDate,
  setSelectedSpecialist,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';

const EMPTY_CATEGORIES: Category[] = [];
const emptyMap: Record<number, Service[] | undefined> = {};

const useReserveController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_CATEGORIES,
  );
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    undefined,
  );
  const serviceCategoryMap = useAppSelector(state =>
    state.data.serviceByCategoryMap
      ? state.data.serviceByCategoryMap
      : emptyMap,
  );
  const fullServices = useAppSelector(state => state.data.fullServices);
  const selectedServices = useAppSelector(state => state.data.selectedServices);

  useFocusEffect(
    useCallback(() => {
      dispatch(setSelectedVisitSlots(undefined));
      dispatch(setSelectedSpecialist(undefined));
      dispatch(setAppointmentDate(undefined));
      dispatch(getCategoriesRequest());
      if (selectedCategory != null) {
        dispatch(getServiceByCategoryIdRequest({id: selectedCategory}));
      } else {
        dispatch(getServiceByCategoryIdRequest({id: undefined}));
      }
    }, [dispatch, selectedCategory]),
  );

  const services: Service[] = useMemo(() => {
    if (
      selectedCategory != null &&
      serviceCategoryMap &&
      serviceCategoryMap[selectedCategory]
    ) {
      return serviceCategoryMap[selectedCategory] ?? [];
    }

    if (selectedCategory == null && fullServices) {
      return fullServices;
    }

    return [];
  }, [selectedCategory, fullServices, serviceCategoryMap]);

  const isContinueVisible = Boolean(
    selectedServices && selectedServices.length > 0,
  );

  const onContinuePressed = useCallback(() => {
    if (!isContinueVisible) return;
    navigation.navigate('GroupBookingAdditionalServices');
  }, [isContinueVisible, navigation]);

  return {
    categories,
    isContinueVisible,
    onContinuePressed,
    selectedCategory,
    services,
    setSelectedCategory,
  };
};

export default useReserveController;
