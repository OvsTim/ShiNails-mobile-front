import {useEffect, useRef, useState} from 'react';
import {Platform} from 'react-native';
import {appleAuthAndroid} from '@invertase/react-native-apple-authentication';
import GoogleSignin from '@novastera-oss/rn-google-signin';
import {unwrapResult} from '@reduxjs/toolkit';
import {AuthRegisterInitRequest, AuthRegisterVerifyRequest} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {
  authAnonymousLoginRequest,
  authAppleLoginRequest,
  authGoogleLoginRequest,
  authRegisterCompleteRequest,
  authRegisterInitRequest,
  authRegisterVerifyRequest,
  authResendCodeRequest,
} from 'appRedux/thunks';
import {setPassedQuiz} from 'appRedux/UserDataSlice.ts';
import {useTimeout} from 'hooks';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {AppError} from 'utils/handler.tsx';
import {screenLog} from 'utils/logging';
import {
  appleAndroidAuthDebugPayload,
  appleIOSAuthDebugPayload,
  appleLoginAndroid,
  appleLoginiOS,
  displayNameFromAppleAndroid,
  displayNameFromAppleFullName,
  displayNameFromGoogleSignIn,
  googleAuthDebugPayload,
  googleInit,
  googleLogin,
} from 'utils/socials.ts';

type LoadingType = 'getCode' | 'confirmCode' | 'setPassword' | '';
type CreditalType = 'phone' | 'email';
const useSignUpPagerController = () => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation(['signUp', 'common']);
  const [page, setPage] = useState(0);
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [loadingType, setLoadingType] = useState<LoadingType>('');
  const [creditalType, setCreditalType] = useState<CreditalType>('email');
  const [consentApply, setConsentApply] = useState<boolean>(true);
  const [errorCredentials, setErrorCredentials] = useState<string>('');
  const [errorCode, setErrorCode] = useState<string>('');
  const [errorSocial, setErrorSocial] = useState<string>('');
  const [session, setSession] = useState<string>('');
  const [registerToken, setRegisterToken] = useState<string>('');
  const [appleSupported, setAppleSupported] = useState<boolean>(false);
  const [googleSupported, setGoogleSupported] = useState<boolean>(false);
  const pagerRef = useRef<PagerView>(null);

  const {timeString, reset, start, isRunning} = useTimeout();

  useEffect(() => {
    GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: false}).then(
      r => {
        setGoogleSupported(r);
      },
    );
  }, []);

  useEffect(() => {
    if (Platform.OS === 'android') {
      setAppleSupported(appleAuthAndroid.isSupported);
    } else setAppleSupported(true);
  }, []);

  const onCreateAccountPressed = () => {
    pagerRef.current?.setPage(page + 1);
  };

  const onGooglePressed = () => {
    setErrorSocial('');
    googleInit();
    googleLogin()
      .then(res => {
        const name = displayNameFromGoogleSignIn(res);
        screenLog.info(
          'Google auth provider data',
          googleAuthDebugPayload(res, name),
        );
        if (res.idToken) {
          dispatch(
            authGoogleLoginRequest({
              idToken: res.idToken,
              ...(name && {name}),
            }),
          )
            .then(unwrapResult)
            .then(_result => {
              console.log('res', _result);
            })
            .catch((err: AppError) => {
              setErrorSocial(err.message);
            });
        } else {
          setErrorSocial(t('common:socialAuthFailed'));
        }
      })
      .catch((err: AppError) => {
        screenLog.error('Error', err);
        setErrorSocial(err.message);
      });
  };

  const onApplePressed = () => {
    setErrorSocial('');
    if (Platform.OS === 'android') {
      appleLoginAndroid()
        .then(res => {
          const name = displayNameFromAppleAndroid(res);
          screenLog.info(
            'Apple auth provider data',
            appleAndroidAuthDebugPayload(res, name),
          );
          if (res.id_token && res.code) {
            dispatch(
              authAppleLoginRequest({
                authorizationCode: res.code,
                idToken: res.id_token,
                nonce: res.nonce || '',
                ...(name && {name}),
              }),
            )
              .then(unwrapResult)
              .then(_result => {
                console.log('res', _result);
              })
              .catch((err: AppError) => {
                setErrorSocial(err.message);
              });
          } else {
            setErrorSocial(t('common:socialAuthFailed'));
          }
        })
        .catch((err: AppError) => {
          screenLog.error('Error', err);
          setErrorSocial(err.message);
        });
    } else if (Platform.OS === 'ios') {
      appleLoginiOS()
        .then(res => {
          const name = displayNameFromAppleFullName(res.fullName);
          screenLog.info(
            'Apple auth provider data',
            appleIOSAuthDebugPayload(res, name),
          );
          if (res.identityToken && res.authorizationCode) {
            dispatch(
              authAppleLoginRequest({
                authorizationCode: res.authorizationCode,
                idToken: res.identityToken,
                nonce: res.nonce,
                ...(name && {name}),
              }),
            )
              .then(unwrapResult)
              .then(_result => {
                console.log('res', _result);
              })
              .catch((err: AppError) => {
                setErrorSocial(err.message);
              });
          } else {
            setErrorSocial(t('common:socialAuthFailed'));
          }
        })
        .catch((err: AppError) => {
          screenLog.error('Error', err);
          setErrorSocial(err.message);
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
      .catch((err: AppError) => {
        setErrorCredentials(err.message);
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
      .catch((err: AppError) => {
        setErrorCredentials(err.message);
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
      .catch((err: AppError) => {
        setErrorCode(err.message);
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

  const signInAnon = () => {
    dispatch(authAnonymousLoginRequest())
      .then(unwrapResult)
      .then(() => {
        dispatch(setPassedQuiz(true));
      });
  };

  return {
    appleSupported,
    consentApply,
    creditalType,
    errorCode,
    errorCredentials,
    errorSocial,
    googleSupported,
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
    setErrorSocial,
    setPage,
    setPassword,
    setRegisterEmail,
    setRegisterName,
    setRegisterPhone,
    setRepeatPassword,
    setVerificationCode,
    signInAnon,
    timeString,
    verificationCode,
  };
};

export default useSignUpPagerController;
