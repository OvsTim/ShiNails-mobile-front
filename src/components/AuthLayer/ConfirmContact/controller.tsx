import {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/core';
import {unwrapResult} from '@reduxjs/toolkit';
import {AuthResendCodeRequest} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {authResendCodeRequest, authVerifyRequest} from 'appRedux/thunks';
import {useTimeout} from 'hooks';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import {useTranslation} from 'react-i18next';
import {AppError} from 'utils/handler.tsx';

const useConfirmContactController = (
  params: RootStackParamList['ConfirmContact'],
) => {
  const dispatch = useAppDispatch();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorCode, setErrorCode] = useState('');
  const {t} = useTranslation(['signUp']);

  const {isRunning, timeString, start, reset} = useTimeout();

  useFocusEffect(
    useCallback(() => {
      start();
    }, []),
  );

  const onConfirm = () => {
    if (loading) {
      return;
    }

    setLoading(true);
    dispatch(authVerifyRequest({code, uid: params.uid}))
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
      })
      .catch((err: AppError) => {
        console.log(err);
        setErrorCode(err.message);
      })
      .finally(() => setLoading(false));
  };

  const onResend = () => {
    reset();
    const data: AuthResendCodeRequest =
      params.cred === 'phone'
        ? {phoneNumber: params.value}
        : {email: params.value};
    dispatch(authResendCodeRequest(data))
      .then(unwrapResult)
      .then(res => {
        start();
      })
      .catch((err: AppError) => {
        console.log(err);
        setErrorCode(err.message);
      });
  };

  return {
    code,
    errorCode,
    isRunning,
    loading,
    onConfirm,
    onResend,
    setCode,
    setLoading,
    timeString,
  };
};

export default useConfirmContactController;
