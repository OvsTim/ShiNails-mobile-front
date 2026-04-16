import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Category, Service, Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getServiceByCategoryIdRequest,
  postBookingSpecialistsRequest,
} from 'appRedux/thunks';
import {setEditSelectedSpecialist} from 'appRedux/UserDataSlice.ts';
import i18n from 'utils/i18n';
import {errorToast} from 'utils/toasts';

const EMPTY_CATEGORIES: Category[] = [];
const EMPTY_SERVICES_BY_CATEGORY: Record<number, Service[]> = {};
const parsePriceValue = (value: string | number | null | undefined): number => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === 'string') {
    const normalized = value.replace(',', '.').trim();
    if (normalized === '') return 0;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
};

const useEditServiceController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const editService = useAppSelector(state => state.data.editServices);
  const editAppointmentDate = useAppSelector(
    state => state.data.editAppointmentDate,
  );
  const editSelectedSpecialist = useAppSelector(
    state => state.data.editSelectedSpecialist,
  );
  const editOriginalTotalPrice = useAppSelector(
    state => state.data.editOriginalTotalPrice ?? 0,
  );
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_CATEGORIES,
  );
  const serviceByCategoryMap = useAppSelector(
    state => state.data.serviceByCategoryMap ?? EMPTY_SERVICES_BY_CATEGORY,
  );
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
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    () => categories[0]?.id,
  );
  const [_specialistsForCurrentServices, setSpecialistsForCurrentServices] =
    useState<Specialist[] | null>(null);
  const editSelectedSpecialistRef = useRef(editSelectedSpecialist);
  editSelectedSpecialistRef.current = editSelectedSpecialist;
  const initialEditServicesSubtotalRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const [loadingContinue, setLoadingContinue] = useState<boolean>(false);

  const editServiceIds = useMemo(
    () => (editService ?? []).map(s => s.id),
    [editService],
  );
  const editServiceIdsKey = useMemo(() => editServiceIds.join(','), [
    editServiceIds,
  ]);

  useFocusEffect(
    useCallback(() => {
      if (selectedCategory == null) return;
      dispatch(
        getServiceByCategoryIdRequest({
          id: selectedCategory,
          mode: 'replace',
          page: 1,
        }),
      );
    }, [dispatch, selectedCategory]),
  );

  useEffect(() => {
    if (categories.length === 0) return;
    if (
      selectedCategory == null ||
      !categories.some(category => category.id === selectedCategory)
    ) {
      setSelectedCategory(categories[0]?.id);
    }
  }, [categories, selectedCategory]);

  useEffect(() => {
    if (selectedCategory == null) return;
    dispatch(
      getServiceByCategoryIdRequest({
        id: selectedCategory,
        mode: 'replace',
        page: 1,
      }),
    );
  }, [dispatch, selectedCategory]);

  useEffect(() => {
    mountedRef.current = true;
    if (!editServiceIds.length) {
      setSpecialistsForCurrentServices([]);
      return () => {
        mountedRef.current = false;
      };
    }

    dispatch(
      postBookingSpecialistsRequest({
        appointmentDate: editAppointmentDate?.trim() ?? '',
        serviceIds: editServiceIds,
      }),
    )
      .then(unwrapResult)
      .then(response => {
        if (!mountedRef.current) return;
        const specialists = response.specialists ?? [];
        setSpecialistsForCurrentServices(specialists);
        const current = editSelectedSpecialistRef.current;
        if (current && !specialists.some(s => s.id === current.id)) {
          dispatch(setEditSelectedSpecialist(undefined));
        }
      });
    return () => {
      mountedRef.current = false;
    };
  }, [dispatch, editAppointmentDate, editServiceIds, editServiceIdsKey]);

  const editSubtotal = useMemo(() => {
    if (!editService?.length) return 0;
    return editService.reduce((sum, it) => sum + parsePriceValue(it.price), 0);
  }, [editService]);

  useEffect(() => {
    if (initialEditServicesSubtotalRef.current != null) return;
    if (!editService?.length) return;
    initialEditServicesSubtotalRef.current = editService.reduce(
      (sum, service) => sum + parsePriceValue(service.price),
      0,
    );
  }, [editService]);

  const onContinuePressed = useCallback(() => {
    if (loadingContinue || !editServiceIds.length) return;

    const initialServicesSubtotal = initialEditServicesSubtotalRef.current;
    const isServicesPriceUnchanged =
      initialServicesSubtotal != null &&
      Math.abs(editSubtotal - initialServicesSubtotal) < 0.01;

    if (editSubtotal < editOriginalTotalPrice && !isServicesPriceUnchanged) {
      errorToast(i18n.t('confirmOrder:priceWarningCaption') as string);
      return;
    }

    setLoadingContinue(true);
    navigation.navigate('AllMasters');
    setLoadingContinue(false);
  }, [
    editSubtotal,
    editOriginalTotalPrice,
    loadingContinue,
    editServiceIds,
    navigation,
  ]);
  const isContinueVisible = useMemo(() => Boolean(editService?.length), [
    editService?.length,
  ]);

  const categoryServices = useMemo(() => {
    const base = selectedCategory ? serviceByCategoryMap[selectedCategory] : [];
    if (!base?.length) return [];
    return base;
  }, [selectedCategory, serviceByCategoryMap]);

  const isServicesLoading = useMemo(() => {
    if (selectedCategory == null) return false;
    const loading = categoryServicesLoading?.[selectedCategory];
    const hasEntry = serviceByCategoryMap[selectedCategory] !== undefined;
    if (loading === true) return true;
    if (hasEntry) return false;
    return loading !== false;
  }, [
    categoryServicesLoading,
    selectedCategory,
    serviceByCategoryMap,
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
    if (selectedCategory == null) return;
    if (isServicesLoading || isServicesLoadingMore || !hasNextPage) return;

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

  return {
    categories,
    editAppointmentDate,
    editSelectedSpecialist,
    editService,
    fullServices: categoryServices,
    hasNextPage,
    isContinueVisible,
    isServicesLoading,
    isServicesLoadingMore,
    loadMoreServices,
    loadingContinue,
    onContinuePressed,
    selectedCategory,
    setSelectedCategory,
  };
};

export default useEditServiceController;
