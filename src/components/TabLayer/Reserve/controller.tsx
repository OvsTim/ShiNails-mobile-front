import {useCallback, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Category, Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getCategoriesRequest,
  getServiceByCategoryIdRequest,
} from 'appRedux/thunks';
import {resetBookingSelectionState} from 'appRedux/UserDataSlice.ts';
import {sortServicesSelectedFirst} from 'utils/sortServicesSelectedFirst.ts';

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
  const [selectedIdsAtFocus, setSelectedIdsAtFocus] = useState<number[]>([]);
  const serviceCategoryMap = useAppSelector(state =>
    state.data.serviceByCategoryMap
      ? state.data.serviceByCategoryMap
      : emptyMap,
  );
  const fullServices = useAppSelector(state => state.data.fullServices);
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedServicesRef = useRef(selectedServices);
  selectedServicesRef.current = selectedServices;

  useFocusEffect(
    useCallback(() => {
      // Snapshot selected IDs first (before reset) so list sort is correct; ref avoids infinite loop and re-sort on selection.
      setSelectedIdsAtFocus(
        selectedServicesRef.current?.map(s => s.id) ?? [],
      );
      dispatch(resetBookingSelectionState());
      dispatch(getCategoriesRequest());
      if (selectedCategory != null) {
        dispatch(getServiceByCategoryIdRequest({id: selectedCategory}));
      } else {
        dispatch(getServiceByCategoryIdRequest({id: undefined}));
      }
    }, [dispatch, selectedCategory]),
  );

  const services: Service[] = useMemo(() => {
    let base: Service[] = [];
    if (
      selectedCategory != null &&
      serviceCategoryMap &&
      serviceCategoryMap[selectedCategory]
    ) {
      base = serviceCategoryMap[selectedCategory] ?? [];
    } else if (selectedCategory == null && fullServices) {
      base = fullServices;
    }
    return sortServicesSelectedFirst(base, selectedIdsAtFocus);
  }, [selectedCategory, fullServices, serviceCategoryMap, selectedIdsAtFocus]);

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
