import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Category, Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getCategoriesRequest,
  getServiceByCategoryIdRequest,
} from 'appRedux/thunks';
import {setBookingEnteredViaReserveTab} from 'appRedux/UserDataSlice.ts';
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
  const categoryServicesLoading = useAppSelector(
    state => state.data.categoryServicesLoading,
  );
  const categoryServicesLoadingMore = useAppSelector(
    state => state.data.categoryServicesLoadingMore,
  );
  const servicesHasNextByCategory = useAppSelector(
    state => state.data.servicesHasNextByCategory,
  );
  const servicesPaginationByCategory = useAppSelector(
    state => state.data.servicesPaginationByCategory,
  );
  const fullServicesLoading = useAppSelector(
    state => state.data.fullServicesLoading,
  );
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedServicesRef = useRef(selectedServices);
  selectedServicesRef.current = selectedServices;

  useEffect(() => {
    if (categories.length === 0) return;
    const firstId = categories[0].id;
    if (
      selectedCategory == null ||
      !categories.some(c => c.id === selectedCategory)
    ) {
      setSelectedCategory(firstId);
    }
  }, [categories, selectedCategory]);

  useFocusEffect(
    useCallback(() => {
      // Snapshot selected IDs for sort; ref avoids infinite loop and re-sort on selection.
      // Do not reset booking state here — resetting on every Reserve focus (or when category
      // changes while focused) cleared selectedVisitSlots / appointmentDate during group flow.
      setSelectedIdsAtFocus(selectedServicesRef.current?.map(s => s.id) ?? []);
      dispatch(getCategoriesRequest());
    }, [dispatch]),
  );

  useEffect(() => {
    if (selectedCategory == null) {
      return;
    }

    dispatch(
      getServiceByCategoryIdRequest({
        id: selectedCategory,
        mode: 'replace',
        page: 1,
      }),
    );
  }, [dispatch, selectedCategory]);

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

  const isServicesLoading = useMemo(() => {
    if (selectedCategory != null) {
      const loading = categoryServicesLoading?.[selectedCategory];
      const hasEntry = serviceCategoryMap?.[selectedCategory] !== undefined;
      if (loading === true) {
        return true;
      }

      if (hasEntry) {
        return false;
      }

      return loading !== false;
    }

    const hasFull = fullServices != null;
    if (fullServicesLoading === true) {
      return true;
    }

    if (hasFull) {
      return false;
    }

    return fullServicesLoading !== false;
  }, [
    selectedCategory,
    serviceCategoryMap,
    fullServices,
    categoryServicesLoading,
    fullServicesLoading,
  ]);

  const hasNextPage =
    selectedCategory != null
      ? servicesHasNextByCategory?.[selectedCategory] ?? false
      : false;
  const isServicesLoadingMore =
    selectedCategory != null
      ? categoryServicesLoadingMore?.[selectedCategory] ?? false
      : false;

  const loadMoreServices = useCallback(() => {
    if (selectedCategory == null) {
      return;
    }

    if (isServicesLoading || isServicesLoadingMore || !hasNextPage) {
      return;
    }

    const currentPage =
      servicesPaginationByCategory?.[selectedCategory]?.page ?? 1;
    dispatch(
      getServiceByCategoryIdRequest({
        id: selectedCategory,
        mode: 'append',
        page: currentPage + 1,
      }),
    );
  }, [
    dispatch,
    hasNextPage,
    isServicesLoading,
    isServicesLoadingMore,
    selectedCategory,
    servicesPaginationByCategory,
  ]);

  const isContinueVisible = Boolean(
    selectedServices && selectedServices.length > 0,
  );

  const onContinuePressed = useCallback(() => {
    if (!isContinueVisible) return;
    dispatch(setBookingEnteredViaReserveTab(true));
    navigation.navigate('GroupBookingAdditionalServices');
  }, [dispatch, isContinueVisible, navigation]);

  return {
    categories,
    hasNextPage,
    isContinueVisible,
    isServicesLoading,
    isServicesLoadingMore,
    loadMoreServices,
    onContinuePressed,
    selectedCategory,
    services,
    setSelectedCategory,
  };
};

export default useReserveController;
