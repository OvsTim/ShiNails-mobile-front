import {useRef, useState} from 'react';
import {Platform} from 'react-native';
import {unwrapResult} from '@reduxjs/toolkit';
import {AuthRegisterInitRequest, AuthRegisterVerifyRequest} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {
  authAppleLoginRequest,
  authGoogleLoginRequest,
  authRegisterCompleteRequest,
  authRegisterInitRequest,
  authRegisterVerifyRequest,
  authResendCodeRequest,
} from 'appRedux/thunks';
import {useTimeout} from 'hooks';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {screenLog} from 'utils/logging';
import {
  appleLoginAndroid,
  appleLoginiOS,
  googleInit,
  googleLogin,
} from 'utils/socials.ts';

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
  const [consentApply, setConsentApply] = useState<boolean>(true);
  const [errorCredentials, setErrorCredentials] = useState<string>('');
  const [errorCode, setErrorCode] = useState<string>('');
  const [session, setSession] = useState<string>('');
  const [registerToken, setRegisterToken] = useState<string>('');
  const pagerRef = useRef<PagerView>(null);

  const {timeString, reset, stop, start, isRunning} = useTimeout();

  const onCreateAccountPressed = () => {
    pagerRef.current?.setPage(page + 1);
  };

  const onGooglePressed = () => {
    googleInit();
    googleLogin()
      .then(res => {
        if (res.idToken) {
          dispatch(authGoogleLoginRequest({idToken: res.idToken}))
            .then(unwrapResult)
            .then(res => {
              console.log('res', res);
            });
        }
      })
      .catch(error => {
        screenLog.error('Error', error);
      });
  };

  const onApplePressed = () => {
    if (Platform.OS === 'android') {
      appleLoginAndroid()
        .then(res => {
          if (res.id_token && res.code) {
            dispatch(
              authAppleLoginRequest({
                authorizationCode: res.code,
                idToken: res.id_token,
                nonce: res.nonce || '',
              }),
            )
              .then(unwrapResult)
              .then(res => {
                console.log('res', res);
              });
          }
        })
        .catch(error => {
          screenLog.error('Error', error);
        });
    } else if (Platform.OS === 'ios') {
      appleLoginiOS()
        .then(res => {
          if (res.identityToken && res.authorizationCode) {
            dispatch(
              authAppleLoginRequest({
                authorizationCode: res.authorizationCode,
                idToken: res.identityToken,
                nonce: res.nonce,
              }),
            )
              .then(unwrapResult)
              .then(res => {
                console.log('res', res);
              });
          }
        })
        .catch(error => {
          screenLog.error('Error', error);
        });
    }
  };

  const onSendCodePressed = () => {
    setErrorCredentials('');
    setLoadingType('getCode');
    const data: AuthRegisterInitRequest =
      creditalType === 'phone'
        ? {
            fullName: registerName.trim(),
            phoneNumber: registerPhone,
          }
        : {
            email: registerEmail,
            fullName: registerName.trim(),
          };

    dispatch(authRegisterInitRequest(data))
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
  };

  const onResendCodePressed = () => {
    reset();
    dispatch(
      authResendCodeRequest(
        creditalType === 'phone'
          ? {phoneNumber: registerPhone}
          : {email: registerEmail},
      ),
    )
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
  };

  const onConfirmCodePressed = () => {
    setErrorCode('');
    setLoadingType('confirmCode');
    const data: AuthRegisterVerifyRequest =
      creditalType === 'phone'
        ? {
            code: verificationCode,
            phoneNumber: registerPhone,
            sessionInfo: session,
          }
        : {
            code: verificationCode,
            email: registerEmail,
            sessionInfo: session,
          };

    dispatch(authRegisterVerifyRequest(data))
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
        setRegisterToken(res.registrationToken);
        pagerRef.current?.setPage(page + 1);
      })
      .catch(e => {
        setErrorCode(t('signUp:error'));
      })
      .finally(() => setLoadingType(''));
  };

  const onPasswordSet = () => {
    setLoadingType('setPassword');
    screenLog.warn('data', password, registerToken);
    dispatch(
      authRegisterCompleteRequest({password, registrationToken: registerToken}),
    )
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
      })
      .catch(err => {
        console.log(err);
      })
      .finally(() => setLoadingType(''));
  };

  return {
    consentApply,
    creditalType,
    errorCode,
    errorCredentials,
    isRunning,
    loadingType,
    onApplePressed,
    onConfirmCodePressed,
    onCreateAccountPressed,
    onGooglePressed,
    onPasswordSet,
    onResendCodePressed,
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
    setPage,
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
