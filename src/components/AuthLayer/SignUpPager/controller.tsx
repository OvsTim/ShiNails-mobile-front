import {useRef, useState} from 'react';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {
  authPhoneSendCodeRequest,
  authPhoneVerifyCodeRequest,
} from 'appRedux/thunks';
import {useTimeout} from 'hooks';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';

type LoadingType = 'getCode' | 'confirmCode' | 'setPassword' | '';
type CreditalType = 'phone' | 'email';
const useSignUpPagerController = () => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation(['signUp']);
  const [page, setPage] = useState(0);
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [loadingType, setLoadingType] = useState<LoadingType>('');
  const [creditalType, setCreditalType] = useState<CreditalType>('phone');
  const [consentApply, setConsentApply] = useState<boolean>(false);
  const [errorCredentials, setErrorCredentials] = useState<string>('');
  const [errorCode, setErrorCode] = useState<string>('');
  const [session, setSession] = useState<string>('');
  const pagerRef = useRef<PagerView>(null);

  const {timeString, reset, stop, start, isRunning} = useTimeout();

  const onCreateAccountPressed = () => {
    pagerRef.current?.setPage(page + 1);
  };

  const onGooglePressed = () => {};

  const onApplePressed = () => {};

  const onSendCodePressed = () => {
    setErrorCredentials('');
    setLoadingType('getCode');
    if (creditalType === 'phone') {
      dispatch(authPhoneSendCodeRequest({phoneNumber: registerPhone}))
        .then(unwrapResult)
        .then(res => {
          console.log('res', res);
          start();
          setSession(res.sessionInfo);
          pagerRef.current?.setPage(page + 1);
        })
        .catch(err => {
          setErrorCredentials(t('signUp:error'));
          console.log(err);
        })
        .finally(() => setLoadingType(''));
    } else {
      // dispatch(authEmailRe({phoneNumber: registerPhone}))
      //   .then(unwrapResult)
      //   .then(res => {
      //     console.log('res',res)
      //     pagerRef.current?.setPage(page + 1);
      //   })
      //   .catch(err => {
      //     console.log(err);
      //   })
      //   .finally(() => setLoadingType(''));
    }
  };

  const onResendCodePressed = () => {
    reset();
    if (creditalType === 'phone') {
      dispatch(authPhoneSendCodeRequest({phoneNumber: registerPhone}))
        .then(unwrapResult)
        .then(res => {
          console.log('res', res);
          start();
          setSession(res.sessionInfo);
        })
        .catch(err => {
          setErrorCredentials(t('signUp:error'));
          console.log(err);
        })
        .finally(() => setLoadingType(''));
    } else {
    }
  };

  const onConfirmCodePressed = () => {
    setErrorCode('');
    setLoadingType('confirmCode');
    dispatch(
      authPhoneVerifyCodeRequest({
        code: verificationCode,
        sessionInfo: session,
      }),
    )
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
        pagerRef.current?.setPage(page + 1);
      })
      .catch(e => {
        setErrorCode(t('signUp:error'));
      })
      .finally(() => setLoadingType(''));
  };

  return {
    consentApply,
    creditalType,
    errorCredentials,
    loadingType,
    onApplePressed,
    onConfirmCodePressed,
    onCreateAccountPressed,
    errorCode,
    onGooglePressed,
    onSendCodePressed,
    page,
    pagerRef,
    password,
    registerEmail,
    registerName,
    registerPhone,
    repeatPassword,
    setConsentApply,
    setCreditalType,
    isRunning,
    setPage,
    onResendCodePressed,
    setPassword,
    setRegisterEmail,
    setRegisterName,
    setRegisterPhone,
    setRepeatPassword,
    setVerificationCode,
    timeString,
    verificationCode,
  };
};

export default useSignUpPagerController;
