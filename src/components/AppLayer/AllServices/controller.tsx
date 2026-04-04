import {useCallback, useMemo, useRef, useState} from 'react';
import {Alert} from 'react-native';
import {
  StackActions,
  useFocusEffect,
  useNavigation,
  type NavigationProp,
  type ParamListBase,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Category, Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getServiceByCategoryIdRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import {sortServicesSelectedFirst} from 'utils/sortServicesSelectedFirst.ts';
import {getOrderedSlotsForPayload} from 'appRedux/UserDataSlice.ts';

const EMPTY_STATE: Array<Category> = [];
const emptyMap: Record<number, any> = {};

function popBackToConfirmOrder(nav: NavigationProp<ParamListBase>): void {
  let current: NavigationProp<ParamListBase> | undefined = nav;
  while (current) {
    const routes = current.getState()?.routes ?? [];
    const confirmIdx = routes.findIndex(r => r.name === 'ConfirmOrder');
    if (confirmIdx >= 0) {
      const popCount = routes.length - 1 - confirmIdx;
      if (popCount > 0) {
        current.dispatch(StackActions.pop(popCount));
        return;
      }
    }
    current = current.getParent() as NavigationProp<ParamListBase> | undefined;
  }
  nav.navigate('ConfirmOrder' as never);
}

const useAllServicesController = (
  params: RootStackParamList['AllServices'],
) => {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_STATE,
  );
  const navigation = useNavigation();
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedServicesRef = useRef(selectedServices);
  selectedServicesRef.current = selectedServices;
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const appointmentDate = useAppSelector(state => state.data.appointmentDate);

  const returnToConfirmOrderAfterValidate =
    params?.returnToConfirmOrderAfterValidate === true;

  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    params.categoryId,
  );
  const [selectedIdsAtFocus, setSelectedIdsAtFocus] = useState<number[]>([]);
  const [loadingContinue, setLoadingContinue] = useState<boolean>(false);

  const serviceCategoryMap = useAppSelector(state =>
    state.data.serviceByCategoryMap
      ? state.data.serviceByCategoryMap
      : emptyMap,
  );
  const fullServices = useAppSelector(state => state.data.fullServices);

  // If user already selected a specialist (or multiple specialists in group flow),
  // filter services accordingly on the AllServices screen.
  const specialistIds = useMemo(() => {
    const idsFromSlots = selectedVisitSlots?.map(s => s.specialistId) ?? [];
    const idsFallback =
      selectedSpecialist?.id != null ? [selectedSpecialist.id] : [];

    const ids = idsFromSlots.length > 0 ? idsFromSlots : idsFallback;
    if (!ids.length) return undefined;

    return Array.from(new Set(ids)).sort((a, b) => a - b);
  }, [selectedVisitSlots, selectedSpecialist?.id]);

  useFocusEffect(
    useCallback(() => {
      if (selectedCategory) {
        dispatch(
          getServiceByCategoryIdRequest({
            specialistIds,
            id: selectedCategory,
          }),
        );
      } else {
        dispatch(
          getServiceByCategoryIdRequest({
            specialistIds,
            id: undefined,
          }),
        );
      }
      // Snapshot selected IDs at focus only (ref so list does not re-sort on selection).

      setSelectedIdsAtFocus(selectedServicesRef.current?.map(s => s.id) ?? []);
    }, [dispatch, selectedCategory, specialistIds]),
  );

  const isNextVisible = Boolean(selectedServices?.length && appointmentDate);

  const mastersChosenViaSlots = useMemo(() => {
    const count = selectedServices?.length ?? 0;
    if (count === 0) return false;
    return (
      getOrderedSlotsForPayload(selectedVisitSlots ?? []).length === count
    );
  }, [selectedVisitSlots, selectedServices?.length]);

  const isContinueVisible = Boolean(
    selectedServices?.length &&
      appointmentDate &&
      (selectedSpecialist != null || mastersChosenViaSlots),
  );

  const onDateRowPress = useCallback(() => {
    navigation.navigate('SelectDateTime');
  }, [navigation]);

  const onMasterRowPress = useCallback(() => {
    if (!selectedServices?.length) {
      Alert.alert(
        '', // title can be from i18n if needed
        'Select at least one service first',
        [{text: 'OK'}],
      );
      return;
    }

    navigation.navigate('AllMasters', {fromAllServices: true});
  }, [navigation, selectedServices]);

  const onNextPressed = useCallback(() => {
    if (!selectedServices?.length || !appointmentDate) return;
    if (loadingContinue) return;

    setLoadingContinue(true);
    dispatch(
      postBookingValidateRequest({
        appointmentDate,
        serviceIds: selectedServices.map(it => it.id),
        // ...(selectedSpecialist ? {specialistIds: [selectedSpecialist.id]} : {}),
      }),
    )
      .then(unwrapResult)
      .then(res => {
        if (res.success) {
          if (returnToConfirmOrderAfterValidate) {
            popBackToConfirmOrder(navigation);
          } else {
            navigation.navigate('AllMasters', {fromAllServices: true});
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoadingContinue(false));
  }, [
    dispatch,
    appointmentDate,
    selectedServices,
    selectedSpecialist,
    loadingContinue,
    navigation,
    returnToConfirmOrderAfterValidate,
  ]);

  const onContinuePressed = useCallback(() => {
    if (!selectedServices?.length || !appointmentDate) return;

    if (loadingContinue) {
      return;
    }

    setLoadingContinue(true);
    dispatch(
      postBookingValidateRequest({
        appointmentDate,
        serviceIds: selectedServices.map(it => it.id),
      }),
    )
      .then(unwrapResult)
      .then(res => {
        if (res.success) {
          if (returnToConfirmOrderAfterValidate) {
            popBackToConfirmOrder(navigation);
          } else {
            navigation.navigate('AllMasters', {fromAllServices: true});
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoadingContinue(false));
  }, [
    dispatch,
    appointmentDate,
    selectedServices,
    selectedSpecialist,
    loadingContinue,
    navigation,
    returnToConfirmOrderAfterValidate,
  ]);

  const returnedServices: Service[] = useMemo(() => {
    let base: Service[] = [];
    if (
      selectedCategory &&
      serviceCategoryMap &&
      serviceCategoryMap[selectedCategory]
    ) {
      base = serviceCategoryMap[selectedCategory];
    } else if (!selectedCategory && fullServices) {
      base = fullServices;
    }

    return sortServicesSelectedFirst(base, selectedIdsAtFocus);
  }, [selectedCategory, fullServices, serviceCategoryMap, selectedIdsAtFocus]);

  return {
    appointmentDate,
    categories,
    isContinueVisible,
    isNextVisible,
    loadingContinue,
    onContinuePressed,
    onDateRowPress,
    onMasterRowPress,
    onNextPressed,
    selectedCategory,
    selectedServices,
    selectedSpecialist,
    setSelectedCategory,
    services: returnedServices,
  };
};

export default useAllServicesController;
