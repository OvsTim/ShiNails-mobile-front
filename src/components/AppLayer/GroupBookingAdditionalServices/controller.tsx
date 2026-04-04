import {useCallback, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getServiceByCategoryIdRequest} from 'appRedux/thunks';

const useGroupBookingAdditionalServicesController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedServicesRef = useRef(selectedServices);
  selectedServicesRef.current = selectedServices;
  const fullServices = useAppSelector(state => state.data.fullServices);
  const [selectedIdsAtFocus, setSelectedIdsAtFocus] = useState<number[]>([]);

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceByCategoryIdRequest({id: undefined}));
      // Snapshot IDs already selected when opening this screen; those stay off the list.
      setSelectedIdsAtFocus(
        selectedServicesRef.current?.map(s => s.id) ?? [],
      );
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
    navigation.navigate('GroupBookingChooseSpecialist');
  }, [isContinueVisible, navigation]);

  return {
    isContinueVisible,
    onContinuePressed,
    services,
  };
};

export default useGroupBookingAdditionalServicesController;
