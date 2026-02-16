import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {postBookingConfirmRequest} from 'appRedux/thunks';
import {AppError} from 'utils/handler.tsx';

const useConfirmOrderController = () => {
  const selectedServices = useAppSelector(state => state.data.selectedServices);
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const appointmentDate = useAppSelector(state => state.data.appointmentDate);
  const navigation = useNavigation<StackNavigationProp<any>>();
  const dispatch = useAppDispatch();
  const location = useAppSelector(state => state.data.point);
  const textAddress = useAppSelector(state => state.data.textAddress);

  const [commentary, setCommentary] = useState('');
  const [giftCode, setGiftCode] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const onContinuePressed = () => {
    if (loading) return;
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
  };

  return {
    activeIndex,
    appointmentDate,
    commentary,
    giftCode,
    loading,
    onContinuePressed,
    selectedServices,
    selectedSpecialist,
    setActiveIndex,
    setCommentary,
    setGiftCode,
    setLoading,
  };
};

export default useConfirmOrderController;
