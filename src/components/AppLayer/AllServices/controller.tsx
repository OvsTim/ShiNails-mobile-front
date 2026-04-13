import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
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
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import {
  getServiceByCategoryIdRequest,
  postBookingValidateRequest,
} from 'appRedux/thunks';
import {
  getOrderedSlotsForPayload,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import {
  buildVisitSlotsFromServicesAndSpecialists,
  slotsAlignWithSelectedServices,
} from 'utils/bookingVisitSlots.ts';
import {sortServicesSelectedFirst} from 'utils/sortServicesSelectedFirst.ts';
import {useTranslation} from 'react-i18next';

const EMPTY_STATE: Array<Category> = [];
const emptyMap: Record<number, any> = {};

const popBackToConfirmOrder = function (
  nav: NavigationProp<ParamListBase>,
): void {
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
};

const useAllServicesController = (
  params: RootStackParamList['AllServices'],
) => {
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const {t: tCommon} = useTranslation(['common']);
  const isAnonymous = useIsAnonymous();
  const selectForGiftCard = params?.selectForGiftCard === true;
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_STATE,
  );
  const navigation = useNavigation();

  const redirectAnonymousBookingFlow = useCallback(() => {
    if (selectForGiftCard) {
      return false;
    }

    if (!isAnonymous) {
      return false;
    }

    showToast(tCommon('authorizationRequired'), 'warn');
    navigation.navigate('TabStack', {screen: 'Profile'});
    return true;
  }, [isAnonymous, navigation, selectForGiftCard, showToast, tCommon]);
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
  const hideDateRow = params?.hideDateRow === true;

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
  const categoryServicesLoading = useAppSelector(
    state => state.data.categoryServicesLoading,
  );
  const fullServicesLoading = useAppSelector(
    state => state.data.fullServicesLoading,
  );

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
    return getOrderedSlotsForPayload(selectedVisitSlots ?? []).length === count;
  }, [selectedVisitSlots, selectedServices?.length]);

  const isContinueVisible = Boolean(
    selectedServices?.length &&
      appointmentDate &&
      (selectedSpecialist != null || mastersChosenViaSlots),
  );

  const onDateRowPress = useCallback(() => {
    if (redirectAnonymousBookingFlow()) {
      return;
    }

    navigation.navigate('SelectDateTime');
  }, [navigation, redirectAnonymousBookingFlow]);

  const onMasterRowPress = useCallback(() => {
    if (redirectAnonymousBookingFlow()) {
      return;
    }

    if (!selectedServices?.length) {
      Alert.alert(
        '', // title can be from i18n if needed
        'Select at least one service first',
        [{text: 'OK'}],
      );
      return;
    }

    navigation.navigate('AllMasters', {fromAllServices: true});
  }, [navigation, redirectAnonymousBookingFlow, selectedServices]);

  const completeReturnToConfirmOrderAfterValidate = useCallback(() => {
    if (!hideDateRow && selectedServices?.length) {
      const slots = selectedVisitSlots ?? [];
      const resolvedDate =
        appointmentDate?.trim() || slots[0]?.appointmentDate?.trim() || '';
      const fallback =
        selectedSpecialist?.id != null
          ? {id: selectedSpecialist.id, name: selectedSpecialist.name}
          : slots.length > 0 &&
            slots[0]?.specialistId != null &&
            slots.every(s => s.specialistId === slots[0]?.specialistId)
          ? {
              id: slots[0].specialistId,
              name: slots[0].specialistName ?? '',
            }
          : null;
      if (fallback) {
        const rebuilt = buildVisitSlotsFromServicesAndSpecialists({
          appointmentDate: resolvedDate,
          fallbackSpecialist: fallback,
          services: selectedServices,
        });
        if (rebuilt.length > 0) {
          dispatch(setSelectedVisitSlots(rebuilt));
        }
      }
    }

    popBackToConfirmOrder(navigation);
  }, [
    hideDateRow,
    selectedServices,
    selectedVisitSlots,
    appointmentDate,
    selectedSpecialist,
    dispatch,
    navigation,
  ]);

  const onNextPressed = useCallback(() => {
    if (redirectAnonymousBookingFlow()) {
      return;
    }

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
            if (
              slotsAlignWithSelectedServices(
                selectedVisitSlots,
                selectedServices,
              )
            ) {
              completeReturnToConfirmOrderAfterValidate();
            } else if (hideDateRow) {
              navigation.navigate('GroupBookingChooseSpecialist');
            } else {
              navigation.navigate('AllMasters', {fromAllServices: true});
            }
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
    hideDateRow,
    selectedServices,
    selectedVisitSlots,
    loadingContinue,
    navigation,
    redirectAnonymousBookingFlow,
    returnToConfirmOrderAfterValidate,
    completeReturnToConfirmOrderAfterValidate,
  ]);

  const onContinuePressed = useCallback(() => {
    if (redirectAnonymousBookingFlow()) {
      return;
    }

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
            if (
              slotsAlignWithSelectedServices(
                selectedVisitSlots,
                selectedServices,
              )
            ) {
              completeReturnToConfirmOrderAfterValidate();
            } else if (hideDateRow) {
              navigation.navigate('GroupBookingChooseSpecialist');
            } else {
              navigation.navigate('AllMasters', {fromAllServices: true});
            }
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
    hideDateRow,
    selectedServices,
    selectedVisitSlots,
    loadingContinue,
    navigation,
    redirectAnonymousBookingFlow,
    returnToConfirmOrderAfterValidate,
    completeReturnToConfirmOrderAfterValidate,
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
    isServicesLoading,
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
