import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getServiceByCategoryIdRequest,
  postBookingSpecialistsRequest,
} from 'appRedux/thunks';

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
  const [initialSortedServices, setInitialSortedServices] = useState<Service[]>(
    [],
  );
  const [initialSelectedServiceIds, setInitialSelectedServiceIds] = useState<
    number[] | null
  >(null);
  const hasInitialSortApplied = useRef(false);

  const normalizeServiceIds = useCallback((services?: Service[]) => {
    return Array.from(
      new Set((services || []).map(service => service.id)),
    ).sort((a, b) => a - b);
  }, []);

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceByCategoryIdRequest({id: undefined}));
    }, []),
  );

  const selectedServiceIds = useMemo(
    () => new Set((editService || []).map(service => service.id)),
    [editService],
  );

  const onContinuePressed = () => {
    const serviceIds = editService?.map(service => service.id) || [];
    if (serviceIds.length === 0) {
      return;
    }

    dispatch(postBookingSpecialistsRequest(serviceIds))
      .then(unwrapResult)
      .then(response => {
        const specialists = response.specialists || [];
        const hasCurrentSpecialist = specialists.some(
          specialist => specialist.id === editSelectedSpecialist?.id,
        );

        if (hasCurrentSpecialist) {
          navigation.navigate('SelectLocation');
          return;
        }

        navigation.navigate('AllMasters');
      });
  };

  useEffect(() => {
    if (initialSelectedServiceIds !== null || editService === undefined) {
      return;
    }

    setInitialSelectedServiceIds(normalizeServiceIds(editService));
  }, [editService, initialSelectedServiceIds, normalizeServiceIds]);

  const isContinueVisible = useMemo(() => {
    if (initialSelectedServiceIds === null) {
      return false;
    }

    const currentIds = normalizeServiceIds(editService);

    if (currentIds.length !== initialSelectedServiceIds.length) {
      return true;
    }

    return currentIds.some(
      (id, index) => id !== initialSelectedServiceIds[index],
    );
  }, [editService, initialSelectedServiceIds, normalizeServiceIds]);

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
    onContinuePressed,
    fullServices: hasInitialSortApplied.current
      ? initialSortedServices
      : fullServices || [],
  };
};

export default useEditServiceController;
