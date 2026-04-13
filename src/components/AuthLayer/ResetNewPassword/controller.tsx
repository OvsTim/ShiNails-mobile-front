import {useState} from 'react';
import {StackActions, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {authPasswordResetRequest} from 'appRedux/thunks';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import {AppError} from 'utils/handler.tsx';

const useResetNewPasswordController = (
  params: RootStackParamList['ResetNewPassword'],
) => {
  const dispatch = useAppDispatch();
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const onConfirm = () => {
    setError('');
    if (loading) {
      return;
    }

    setLoading(true);
    dispatch(
      authPasswordResetRequest({firebaseUid: params.firebaseUid, newPassword}),
    )
      .then(unwrapResult)
      .then(() => {
        navigation.dispatch(StackActions.popToTop());
      })
      .catch((err: AppError) => {
        setError(err.message);
        setLoading(false);
      });
  };

  return {
    error,
    loading,
    newPassword,
    onConfirm,
    repeatPassword,
    setNewPassword,
    setRepeatPassword,
  };
};

export default useResetNewPasswordController;
