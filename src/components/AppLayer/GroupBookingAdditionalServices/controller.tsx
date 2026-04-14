import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {Category, Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getCategoriesRequest,
  getServiceByCategoryIdRequest,
} from 'appRedux/thunks';
import type {RootStackParamList} from 'navigation/paramList';
import {sortServicesSelectedFirst} from 'utils/sortServicesSelectedFirst.ts';
import {getDistinctSpecialistCount} from 'utils/bookingVisitSlots';

const EMPTY_CATEGORIES: Category[] = [];
const emptyMap: Record<number, Service[] | undefined> = {};

const useGroupBookingAdditionalServicesController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const route = useRoute<{
    params?: RootStackParamList['GroupBookingAdditionalServices'];
  }>();
  const fromConfirmOrder = route.params?.fromConfirmOrder === true;
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedServicesRef = useRef(selectedServices);
  selectedServicesRef.current = selectedServices;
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
      dispatch(getCategoriesRequest());
      setSelectedIdsAtFocus(selectedServicesRef.current?.map(s => s.id) ?? []);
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

    const excludePreselected = new Set(selectedIdsAtFocus);
    const withoutInitial = base.filter(s => !excludePreselected.has(s.id));
    const selectedIds = selectedServices?.map(s => s.id) ?? [];
    return sortServicesSelectedFirst(withoutInitial, selectedIds);
  }, [
    selectedCategory,
    fullServices,
    serviceCategoryMap,
    selectedIdsAtFocus,
    selectedServices,
  ]);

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
      ? (servicesHasNextByCategory?.[selectedCategory] ?? false)
      : false;
  const isServicesLoadingMore =
    selectedCategory != null
      ? (categoryServicesLoadingMore?.[selectedCategory] ?? false)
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
    if (
      fromConfirmOrder &&
      getDistinctSpecialistCount(selectedVisitSlots, selectedSpecialist) <= 1
    ) {
      navigation.goBack();
      return;
    }

    navigation.navigate('GroupBookingChooseSpecialist');
  }, [
    fromConfirmOrder,
    isContinueVisible,
    navigation,
    selectedSpecialist,
    selectedVisitSlots,
  ]);

  return {
    categories,
    isContinueVisible,
    isServicesLoading,
    isServicesLoadingMore,
    loadMoreServices,
    hasNextPage,
    onContinuePressed,
    selectedCategory,
    services,
    setSelectedCategory,
  };
};

export default useGroupBookingAdditionalServicesController;
