import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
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
  postBookingMastersServicesRequest,
} from 'appRedux/thunks';
import {
  getOrderedSlotsForPayload,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import dayjs from 'dayjs';
import {useTranslation} from 'react-i18next';
import {
  buildVisitSlotsFromServicesAndSpecialists,
  slotsAlignWithSelectedServices,
} from 'utils/bookingVisitSlots.ts';
import {sortServicesSelectedFirst} from 'utils/sortServicesSelectedFirst.ts';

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
  const {i18n, t: tCommon} = useTranslation(['common']);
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
  const masterFirstFlow =
    params?.masterFirst === true || (params?.masterIds?.length ?? 0) > 0;
  /** Group edit from ConfirmOrder: route to GroupBookingChooseSpecialist after validate (not UI). */
  const groupBookingEditFromConfirm =
    params?.groupBookingEditFromConfirm === true ||
    params?.hideDateRow === true;
  const hideDateTimeRow = groupBookingEditFromConfirm;

  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(
    () => params?.categoryId ?? categories[0]?.id,
  );
  const [selectedIdsAtFocus, setSelectedIdsAtFocus] = useState<number[]>([]);
  const [loadingContinue] = useState<boolean>(false);
  const [masterServicesLoading, setMasterServicesLoading] = useState(false);
  const [masterServices, setMasterServices] = useState<Service[]>([]);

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

  const isServicesLoading = useMemo(() => {
    if (masterFirstFlow) {
      return masterServicesLoading;
    }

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
    masterFirstFlow,
    masterServicesLoading,
    selectedCategory,
    serviceCategoryMap,
    fullServices,
    categoryServicesLoading,
    fullServicesLoading,
  ]);

  useEffect(() => {
    if (masterFirstFlow) {
      return;
    }

    if (categories.length === 0) return;
    const firstId = categories[0].id;
    if (
      selectedCategory == null ||
      !categories.some(c => c.id === selectedCategory)
    ) {
      setSelectedCategory(firstId);
    }
  }, [categories, selectedCategory, masterFirstFlow]);

  /**
   * Services-first: load list by category id only.
   */
  useEffect(() => {
    if (masterFirstFlow) {
      return;
    }

    const routeMasterIds =
      params?.masterIds != null && params.masterIds.length > 0
        ? Array.from(new Set(params.masterIds)).sort((a, b) => a - b)
        : undefined;
    if (routeMasterIds != null) {
      return;
    }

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
  }, [dispatch, masterFirstFlow, params?.masterIds, selectedCategory]);

  const hasNextPage =
    selectedCategory != null
      ? (servicesHasNextByCategory?.[selectedCategory] ?? false)
      : false;
  const isServicesLoadingMore =
    selectedCategory != null
      ? (categoryServicesLoadingMore?.[selectedCategory] ?? false)
      : false;

  const loadMoreServices = useCallback(() => {
    if (masterFirstFlow || selectedCategory == null) {
      return;
    }
    if (isServicesLoading || isServicesLoadingMore || !hasNextPage) {
      return;
    }

    const currentPage = servicesPaginationByCategory?.[selectedCategory]?.page ?? 1;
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
    masterFirstFlow,
    selectedCategory,
    servicesPaginationByCategory,
  ]);

  // If user already selected a specialist (or multiple specialists in group flow),
  // filter services accordingly on the AllServices screen.
  const specialistIds = useMemo(() => {
    if (params?.masterIds != null && params.masterIds.length > 0) {
      return Array.from(new Set(params.masterIds)).sort((a, b) => a - b);
    }

    const idsFromSlots = selectedVisitSlots?.map(s => s.specialistId) ?? [];
    const idsFallback =
      selectedSpecialist?.id != null ? [selectedSpecialist.id] : [];

    const ids = idsFromSlots.length > 0 ? idsFromSlots : idsFallback;
    if (!ids.length) return undefined;

    return Array.from(new Set(ids)).sort((a, b) => a - b);
  }, [params?.masterIds, selectedVisitSlots, selectedSpecialist?.id]);

  useFocusEffect(
    useCallback(() => {
      const routeMasterIds =
        params?.masterIds != null && params.masterIds.length > 0
          ? Array.from(new Set(params.masterIds)).sort((a, b) => a - b)
          : undefined;
      if (routeMasterIds != null) {
        setMasterServicesLoading(true);
        dispatch(postBookingMastersServicesRequest({masterIds: routeMasterIds}))
          .then(unwrapResult)
          .then(res => setMasterServices(res.services))
          .catch(() => setMasterServices([]))
          .finally(() => setMasterServicesLoading(false));
        setSelectedIdsAtFocus(selectedServicesRef.current?.map(s => s.id) ?? []);
        return;
      }

      if (selectedCategory) {
        if (masterFirstFlow && specialistIds?.length) {
          setMasterServicesLoading(true);
          dispatch(
            postBookingMastersServicesRequest({masterIds: specialistIds}),
          )
            .then(unwrapResult)
            .then(res => setMasterServices(res.services))
            .catch(() => setMasterServices([]))
            .finally(() => setMasterServicesLoading(false));
        } else if (masterFirstFlow) {
          setMasterServices([]);
        }
      } else if (masterFirstFlow && specialistIds?.length) {
        setMasterServicesLoading(true);
        dispatch(postBookingMastersServicesRequest({masterIds: specialistIds}))
          .then(unwrapResult)
          .then(res => setMasterServices(res.services))
          .catch(() => setMasterServices([]))
          .finally(() => setMasterServicesLoading(false));
      } else if (masterFirstFlow) {
        setMasterServices([]);
      }
      // Services-first list fetch is driven by `selectedCategory` in `useEffect` so the first
      // request always includes `categoryId` after default category is applied.

      // Snapshot selected IDs at focus only (ref so list does not re-sort on selection).

      setSelectedIdsAtFocus(selectedServicesRef.current?.map(s => s.id) ?? []);
    }, [dispatch, selectedCategory, specialistIds, masterFirstFlow, params?.masterIds]),
  );

  const mastersChosenViaSlots = useMemo(() => {
    const count = selectedServices?.length ?? 0;
    if (count === 0) return false;
    return getOrderedSlotsForPayload(selectedVisitSlots ?? []).length === count;
  }, [selectedVisitSlots, selectedServices?.length]);

  const appointmentDateDisplay = useMemo(() => {
    const raw = appointmentDate?.trim();
    if (!raw) {
      return null;
    }

    const d = dayjs(raw);
    if (!d.isValid()) {
      return null;
    }

    const locale = i18n.language?.startsWith('ar') ? 'ar' : 'en';
    return d.locale(locale).format('MMMM D, HH:mm');
  }, [appointmentDate, i18n.language]);

  const hasDateForNonMasterFirst = Boolean(appointmentDate?.trim());

  const isNextVisible = Boolean(
    selectedServices?.length &&
      (masterFirstFlow ? true : hasDateForNonMasterFirst),
  );

  const isContinueVisible = Boolean(
    selectedServices?.length &&
      (masterFirstFlow ? true : hasDateForNonMasterFirst) &&
      (selectedSpecialist != null || mastersChosenViaSlots),
  );

  const onDateRowPress = useCallback(() => {
    if (redirectAnonymousBookingFlow()) {
      return;
    }

    navigation.navigate('SelectDateTime');
  }, [navigation, redirectAnonymousBookingFlow]);

  const completeReturnToConfirmOrderAfterValidate = useCallback(() => {
    if (!groupBookingEditFromConfirm && selectedServices?.length) {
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
    groupBookingEditFromConfirm,
    selectedServices,
    selectedVisitSlots,
    appointmentDate,
    selectedSpecialist,
    dispatch,
    navigation,
  ]);

  const goAllMastersFromServices = useCallback(() => {
    navigation.navigate('AllMasters', {fromAllServices: true});
  }, [navigation]);

  const returnedServices: Service[] = useMemo(() => {
    if (masterFirstFlow) {
      return sortServicesSelectedFirst(masterServices, selectedIdsAtFocus);
    }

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
  }, [
    selectedCategory,
    fullServices,
    serviceCategoryMap,
    selectedIdsAtFocus,
    masterFirstFlow,
    masterServices,
  ]);

  const onNextPressed = useCallback(() => {
    if (redirectAnonymousBookingFlow()) {
      return;
    }

    if (!selectedServices?.length) return;

    if (masterFirstFlow) {
      if (appointmentDate?.trim()) {
        // Date was already chosen via the date row on AllServices — skip SelectDateTime.
        if (returnToConfirmOrderAfterValidate) {
          // Coming back from ConfirmOrder: need validate, then return to ConfirmOrder.
          navigation.navigate('SelectDateTime', {
            goToSelectLocationOnContinue: true,
            requireBookingValidateBeforeLocation: true,
          });
        } else {
          navigation.navigate('SelectLocation');
        }
      } else {
        // No date selected yet — go to SelectDateTime to pick one.
        navigation.navigate('SelectDateTime', {
          goToSelectLocationOnContinue: true,
          ...(returnToConfirmOrderAfterValidate
            ? {requireBookingValidateBeforeLocation: true}
            : {}),
        });
      }
      return;
    }

    if (!returnToConfirmOrderAfterValidate) {
      goAllMastersFromServices();
      return;
    }

    if (!appointmentDate) {
      navigation.navigate('SelectDateTime');
      return;
    }
    if (
      slotsAlignWithSelectedServices(selectedVisitSlots, selectedServices) &&
      !groupBookingEditFromConfirm
    ) {
      completeReturnToConfirmOrderAfterValidate();
      return;
    }

    if (groupBookingEditFromConfirm) {
      navigation.navigate('GroupBookingChooseSpecialist');
      return;
    }

    goAllMastersFromServices();
  }, [
    appointmentDate,
    groupBookingEditFromConfirm,
    selectedServices,
    selectedVisitSlots,
    loadingContinue,
    navigation,
    redirectAnonymousBookingFlow,
    returnToConfirmOrderAfterValidate,
    masterFirstFlow,
    completeReturnToConfirmOrderAfterValidate,
    goAllMastersFromServices,
  ]);

  const onContinuePressed = onNextPressed;

  const isPrimaryButtonVisible = isContinueVisible || isNextVisible;
  const primaryButtonTitleKey = isContinueVisible
    ? 'allServices:continue'
    : 'allServices:next';

  return {
    appointmentDate,
    appointmentDateDisplay,
    categories,
    hideDateTimeRow,
    isContinueVisible,
    isNextVisible,
    isPrimaryButtonVisible,
    isServicesLoading,
    loadingContinue,
    masterFirstFlow,
    showDateTimeRow: !selectForGiftCard && !hideDateTimeRow,
    onContinuePressed,
    onDateRowPress,
    onNextPressed,
    onPrimaryPressed: onNextPressed,
    primaryButtonTitleKey,
    selectedCategory,
    selectedServices,
    selectedSpecialist,
    setSelectedCategory,
    loadMoreServices,
    hasNextPage,
    isServicesLoadingMore,
    services: returnedServices,
  };
};

export default useAllServicesController;
