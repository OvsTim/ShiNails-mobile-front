import {useCallback, useMemo, useRef, useState} from 'react';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getServiceByCategoryIdRequest} from 'appRedux/thunks';
import type {RootStackParamList} from 'navigation/paramList';
import {getDistinctSpecialistCount} from 'utils/bookingVisitSlots';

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
  const fullServices = useAppSelector(state => state.data.fullServices);
  const [selectedIdsAtFocus, setSelectedIdsAtFocus] = useState<number[]>([]);

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceByCategoryIdRequest({id: undefined}));
      // Snapshot IDs already selected when opening this screen; those stay off the list.
      setSelectedIdsAtFocus(selectedServicesRef.current?.map(s => s.id) ?? []);
    }, [dispatch]),
  );

  const services: Service[] = useMemo(() => {
    const all = fullServices ?? [];
    if (!selectedIdsAtFocus.length) return all;
    const exclude = new Set(selectedIdsAtFocus);
    return all.filter(s => !exclude.has(s.id));
  }, [fullServices, selectedIdsAtFocus]);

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
    isContinueVisible,
    onContinuePressed,
    services,
  };
};

export default useGroupBookingAdditionalServicesController;
