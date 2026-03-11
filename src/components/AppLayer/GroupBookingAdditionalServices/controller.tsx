import {useCallback, useMemo, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getServiceByCategoryIdRequest} from 'appRedux/thunks';
import {sortServicesSelectedFirst} from 'utils/sortServicesSelectedFirst.ts';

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
      // Snapshot selected IDs at focus only (ref so list does not re-sort on selection).
      setSelectedIdsAtFocus(
        selectedServicesRef.current?.map(s => s.id) ?? [],
      );
    }, [dispatch]),
  );

  const services: Service[] = useMemo(
    () => sortServicesSelectedFirst(fullServices ?? [], selectedIdsAtFocus),
    [fullServices, selectedIdsAtFocus],
  );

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
