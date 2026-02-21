import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Service, Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {setEditSelectedSpecialist} from 'appRedux/UserDataSlice.ts';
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
  const [specialistsForCurrentServices, setSpecialistsForCurrentServices] =
    useState<Specialist[] | null>(null);
  const hasInitialSortApplied = useRef(false);
  const editSelectedSpecialistRef = useRef(editSelectedSpecialist);
  editSelectedSpecialistRef.current = editSelectedSpecialist;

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
    if (!editServiceIds.length) {
      setSpecialistsForCurrentServices([]);
      return;
    }
    dispatch(postBookingSpecialistsRequest(editServiceIds))
      .then(unwrapResult)
      .then(response => {
        const specialists = response.specialists ?? [];
        setSpecialistsForCurrentServices(specialists);
        const current = editSelectedSpecialistRef.current;
        if (
          current &&
          !specialists.some(s => s.id === current.id)
        ) {
          dispatch(setEditSelectedSpecialist(undefined));
        }
      });
  }, [dispatch, editServiceIds.join(',')]);

  const selectedServiceIds = useMemo(
    () => new Set((editService || []).map(service => service.id)),
    [editService],
  );

  const onContinuePressed = useCallback(() => {
    navigation.navigate('SelectLocation');
  }, [navigation]);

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
    onContinuePressed,
    fullServices: hasInitialSortApplied.current
      ? initialSortedServices
      : fullServices || [],
  };
};

export default useEditServiceController;
