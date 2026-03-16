import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Service, Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getMainDashboardRequest,
  getServiceByCategoryIdRequest,
  postBookingCancelRequest,
  postBookingSpecialistsRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';
import {setEditSelectedSpecialist} from 'appRedux/UserDataSlice.ts';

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
  const fullServices = useAppSelector(state => state.data.fullServices);
  const currentOrder = useAppSelector(state => state.data.currentOrder);
  const [initialSortedServices, setInitialSortedServices] = useState<Service[]>(
    [],
  );
  const [priceWarningModalVisible, setPriceWarningModalVisible] =
    useState(false);
  const [specialistsForCurrentServices, setSpecialistsForCurrentServices] =
    useState<Specialist[] | null>(null);
  const hasInitialSortApplied = useRef(false);
  const editSelectedSpecialistRef = useRef(editSelectedSpecialist);
  editSelectedSpecialistRef.current = editSelectedSpecialist;
  const mountedRef = useRef(true);
  const [loadingContinue, setLoadingContinue] = useState<boolean>(false);

  const normalizeServiceIds = useCallback((services?: Service[]) => {
    return Array.from(
      new Set((services || []).map(service => service.id)),
    ).sort((a, b) => a - b);
  }, []);

  const editServiceIds = useMemo(
    () => (editService ?? []).map(s => s.id),
    [editService],
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceByCategoryIdRequest({id: undefined}));
    }, [dispatch]),
  );

  useEffect(() => {
    mountedRef.current = true;
    if (!editServiceIds.length) {
      setSpecialistsForCurrentServices([]);
      return () => {
        mountedRef.current = false;
      };
    }

    dispatch(postBookingSpecialistsRequest({serviceIds: editServiceIds}))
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
  }, [dispatch, editServiceIds.join(',')]);

  const selectedServiceIds = useMemo(
    () => new Set((editService || []).map(service => service.id)),
    [editService],
  );

  const initialOrderTotal = useMemo(() => {
    if (!currentOrder?.services?.length) return 0;
    return currentOrder.services.reduce(
      (sum, s) => sum + parseInt(s.price, 10),
      0,
    );
  }, [currentOrder]);

  const originalOrderServiceIds = useMemo(
    () =>
      [...(currentOrder?.services ?? [])].map(s => s.id).sort((a, b) => a - b),
    [currentOrder],
  );

  const servicesChanged = useMemo(() => {
    const current = [...(editService ?? []).map(s => s.id)].sort(
      (a, b) => a - b,
    );
    if (originalOrderServiceIds.length !== current.length) return true;
    return originalOrderServiceIds.some((id, i) => id !== current[i]);
  }, [editService, originalOrderServiceIds]);

  const editSubtotal = useMemo(() => {
    if (!editService?.length) return 0;
    return editService.reduce((sum, it) => sum + parseInt(it.price, 10), 0);
  }, [editService]);

  const onContinuePressed = useCallback(() => {
    const shouldWarn =
      currentOrder && servicesChanged && initialOrderTotal > editSubtotal;
    if (shouldWarn) {
      setPriceWarningModalVisible(true);
      return;
    }

    if (loadingContinue || !editSelectedSpecialist || !editAppointmentDate)
      return;

    setLoadingContinue(true);
    dispatch(
      postBookingValidateRequest({
        appointmentDate: editAppointmentDate,
        appointmentId: currentOrder?.id,
        serviceIds: editServiceIds,
        specialistIds: editSelectedSpecialist
          ? [editSelectedSpecialist.id]
          : undefined,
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
    currentOrder,
    servicesChanged,
    initialOrderTotal,
    editSubtotal,
    loadingContinue,
    editSelectedSpecialist,
    editAppointmentDate,
    dispatch,
    editServiceIds,
    navigation,
  ]);

  const onDismissPriceWarning = useCallback(() => {
    setPriceWarningModalVisible(false);
  }, []);

  const onCancelOrderFromWarning = useCallback(() => {
    if (!currentOrder) return;
    setPriceWarningModalVisible(false);
    dispatch(postBookingCancelRequest(currentOrder.id))
      .then(unwrapResult)
      .then(() => dispatch(getMainDashboardRequest()))
      .then(() => {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{name: 'TabStack'}],
          }),
        );
      });
  }, [currentOrder, dispatch, navigation]);

  const isContinueVisible = useMemo(
    () =>
      Boolean(
        editAppointmentDate &&
          editSelectedSpecialist &&
          specialistsForCurrentServices?.some(
            s => s.id === editSelectedSpecialist.id,
          ),
      ),
    [
      editAppointmentDate,
      editSelectedSpecialist,
      specialistsForCurrentServices,
    ],
  );

  useEffect(() => {
    if (
      hasInitialSortApplied.current ||
      !fullServices ||
      fullServices.length === 0
    ) {
      return;
    }

    const sorted = [...fullServices].sort((a, b) => {
      const aSelected = selectedServiceIds.has(a.id) ? 1 : 0;
      const bSelected = selectedServiceIds.has(b.id) ? 1 : 0;

      return bSelected - aSelected;
    });

    setInitialSortedServices(sorted);
    hasInitialSortApplied.current = true;
  }, [fullServices, selectedServiceIds]);

  return {
    editAppointmentDate,
    editSelectedSpecialist,
    editService,
    isContinueVisible,
    loadingContinue,
    onCancelOrderFromWarning,
    onContinuePressed,
    onDismissPriceWarning,
    priceWarningModalVisible,
    fullServices: hasInitialSortApplied.current
      ? initialSortedServices
      : fullServices || [],
  };
};

export default useEditServiceController;
