import {useState} from 'react';
import {StackActions, useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  postBookingConfirmRequest,
  postBookingEditRequest,
} from 'appRedux/thunks';
import {AppError} from 'utils/handler.tsx';

const useConfirmOrderController = () => {
  const isEdit = useAppSelector(state => state.data.isEdit);

  const selectedServices = useAppSelector(state =>
    isEdit ? state.data.editServices : state.data.selectedServices,
  );
  const selectedSpecialist = useAppSelector(state =>
    isEdit ? state.data.editSelectedSpecialist : state.data.selectedSpecialist,
  );
  const appointmentDate = useAppSelector(state => {
    return isEdit ? state.data.editAppointmentDate : state.data.appointmentDate;
  });
  const categories = useAppSelector(state => state.data.categories ?? []);
  const serviceByCategoryMap = useAppSelector(
    state => state.data.serviceByCategoryMap ?? {},
  );
  const navigation = useNavigation<StackNavigationProp<any>>();
  const dispatch = useAppDispatch();
  const location = useAppSelector(state => state.data.point);
  const textAddress = useAppSelector(state => state.data.textAddress);
  const currentOrder = useAppSelector(state => state.data.currentOrder);

  const [commentary, setCommentary] = useState('');
  const [giftCode, setGiftCode] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const getCategoryIdFromServices = (): number => {
    if (!selectedServices?.length) return categories[0]?.id ?? 1;
    for (const [categoryIdStr, services] of Object.entries(
      serviceByCategoryMap,
    )) {
      const serviceIds = services.map(s => s.id);
      if (selectedServices.some(s => serviceIds.includes(s.id))) {
        return Number(categoryIdStr);
      }
    }

    return categories[0]?.id ?? 1;
  };

  const onSelectServices = () => {
    const state = navigation.getState();
    const routes = state.routes;
    const allServicesIndex = routes.findIndex(r => r.name === 'AllServices');
    if (allServicesIndex >= 0) {
      const popCount = state.index - allServicesIndex;
      if (popCount > 0) {
        navigation.dispatch(StackActions.pop(popCount));
      }
    } else {
      navigation.navigate('AllServices', {
        categoryId: getCategoryIdFromServices(),
      });
    }
  };

  const onSelectAnotherMaster = () => {
    const state = navigation.getState();
    const routes = state.routes;
    const allServicesIndex = routes.findIndex(r => r.name === 'AllServices');
    const allMastersIndex = routes.findIndex(r => r.name === 'AllMasters');
    if (allMastersIndex >= 0) {
      const popCount = state.index - allMastersIndex;
      if (popCount > 0) {
        navigation.dispatch(StackActions.pop(popCount));
      }
    } else if (allServicesIndex >= 0) {
      const popCount = state.index - allServicesIndex;
      if (popCount > 0) {
        navigation.dispatch(StackActions.pop(popCount));
      }

      navigation.navigate('AllMasters');
    } else {
      const categoryId = getCategoryIdFromServices();
      navigation.navigate('AllServices', {categoryId});
      navigation.navigate('AllMasters');
    }
  };

  const onContinuePressed = () => {
    if (loading) return;
    if (isEdit === true) {
      if (!currentOrder) {
        return;
      }

      setLoading(true);
      let data: any = {
        address: textAddress,
        appointmentDate: appointmentDate,
        serviceIds: selectedServices?.map(s => s.id),
        specialistId: selectedSpecialist?.id,
      };
      if (commentary) {
        data.comment = commentary;
      }

      dispatch(postBookingEditRequest({data, id: currentOrder.id}))
        .then(unwrapResult)
        .then(() => {
          navigation.popToTop();
        })
        .catch((e: AppError) => {})
        .finally(() => setLoading(false));;
    } else {
      setLoading(true);
      dispatch(
        postBookingConfirmRequest({
          address: textAddress || '',
          appointmentDate: appointmentDate || '',
          comment: commentary,
          locationCoords: location
            ? {lat: location.latitude, lng: location.longitude}
            : {lat: 0, lng: 0},
          serviceIds: selectedServices?.map(it => it.id) || [],
          specialistId: selectedSpecialist?.id || 0,
        }),
      )
        .then(unwrapResult)
        .then(() => {
          navigation.popToTop();
        })
        .catch((e: AppError) => {})
        .finally(() => setLoading(false));
    }
  };

  return {
    activeIndex,
    appointmentDate,
    commentary,
    giftCode,
    isEdit,
    loading,
    onContinuePressed,
    onSelectAnotherMaster,
    onSelectServices,
    selectedServices,
    selectedSpecialist,
    setActiveIndex,
    setCommentary,
    setGiftCode,
    setLoading,
  };
};

export default useConfirmOrderController;
