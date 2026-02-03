import {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/core';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {authPasswordVerifyCodeRequest} from 'appRedux/thunks';
import {useTimeout} from 'hooks';
import {useTranslation} from 'react-i18next';
import {useNavigation} from '@react-navigation/native';

const useResetCodeController = (type: 'phone' | 'email', value: string) => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation(['signUp']);
  const [code, setCode] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
const navigation = useNavigation();

  const {timeString, start, stop, reset, isRunning} = useTimeout();

  useFocusEffect(
    useCallback(() => {
      start();
    }, []),
  );

  const onConfirm = () => {
    setError('');
    setLoading(true);
    if (type === 'phone') {
      // dispatch(authPhoneSendCodeRequest({phoneNumber: registerPhone}))
      //   .then(unwrapResult)
      //   .then(res => {
      //     console.log('res', res);
      //     start();
      //     // setSession(res.sessionInfo);
      //     // pagerRef.current?.setPage(page + 1);
      //   })
      //   .catch(err => {
      //     setError(t('signUp:error'));
      //     console.log(err);
      //   })
      //   .finally(() => setLoading(false));
    } else {
      dispatch(authPasswordVerifyCodeRequest({code, email: value}))
        .then(unwrapResult)
        .then(res => {
          console.log('res', res);
          start();
          // setSession(res.sessionInfo);
          // pagerRef.current?.setPage(page + 1);
        })
        .catch(err => {
          setError(t('signUp:error'));
          console.log(err);
          navigation.navigate('ResetNewPassword')
        })
        .finally(() => setLoading(false));
    }
  };

  const onRepeat = () => {
    start();
    if (type === 'phone') {
      // dispatch(authPhoneSendCodeRequest({phoneNumber: registerPhone}))
      //   .then(unwrapResult)
      //   .then(res => {
      //     console.log('res', res);
      //     start();
      //     setSession(res.sessionInfo);
      //   })
      //   .catch(err => {
      //     setError(t('signUp:error'));
      //     console.log(err);
      //   })
      //   .finally(() => setLoading(false));
    } else {
      dispatch(authPasswordVerifyCodeRequest({code, email: value}))
        .then(unwrapResult)
        .then(res => {
          console.log('res', res);
          // start();
          // setSession(res.sessionInfo);
          // pagerRef.current?.setPage(page + 1);
        })
        .catch(err => {
          setError(t('signUp:error'));
          console.log(err);
        })
        .finally(() => setLoading(false));
    }
  };

  return {
    code,
    error,
    isRunning,
    loading,
    onConfirm,
    onRepeat,
    reset,
    setCode,
    start,
    stop,
    timeString,
  };
};

export default useResetCodeController;
