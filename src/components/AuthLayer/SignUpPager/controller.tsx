import {useEffect, useRef, useState} from 'react';
import {Platform} from 'react-native';
import {appleAuthAndroid} from '@invertase/react-native-apple-authentication';
import GoogleSignin from '@novastera-oss/rn-google-signin';
import auth, {type FirebaseAuthTypes} from '@react-native-firebase/auth';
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
const useSignUpPagerController = () => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation(['signUp', 'common']);
  const [page, setPage] = useState(0);
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [registerPotentialToken, setRegisterPotentialToken] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [loadingType, setLoadingType] = useState<LoadingType>('');
  const [consentApply, setConsentApply] = useState<boolean>(true);
  const [errorCredentials, setErrorCredentials] = useState<string>('');
  const [errorCode, setErrorCode] = useState<string>('');
  const [errorPassword, setErrorPassword] = useState<string>('');
  const [errorSocial, setErrorSocial] = useState<string>('');
  const [appleSupported, setAppleSupported] = useState<boolean>(false);
  const [googleSupported, setGoogleSupported] = useState<boolean>(false);
  const pagerRef = useRef<PagerView>(null);

  const {timeString, reset, start, isRunning} = useTimeout();

  const getFirebaseIdToken = (credential: FirebaseAuthTypes.AuthCredential) =>
    auth()
      .signInWithCredential(credential)
      .then(userCredential => userCredential.user.getIdToken(true));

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

  const onPasswordChange = (value: string) => {
    if (errorPassword) {
      setErrorPassword('');
    }

    setPassword(value);
  };

  const onRepeatPasswordChange = (value: string) => {
    if (errorPassword) {
      setErrorPassword('');
    }

    setRepeatPassword(value);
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
          const credential = auth.GoogleAuthProvider.credential(res.idToken);
          getFirebaseIdToken(credential)
            .then(firebaseIdToken =>
              dispatch(
                authGoogleLoginRequest({
                  idToken: firebaseIdToken,
                  ...(name && {name}),
                }),
              ),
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
          if (res.id_token) {
            const credential = auth.AppleAuthProvider.credential(
              res.id_token,
              res.nonce || undefined,
            );
            getFirebaseIdToken(credential)
              .then(firebaseIdToken =>
                dispatch(
                  authAppleLoginRequest({
                    idToken: firebaseIdToken,
                    ...(name && {name}),
                  }),
                ),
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
          if (res.identityToken) {
            const credential = auth.AppleAuthProvider.credential(
              res.identityToken,
              res.nonce || undefined,
            );
            getFirebaseIdToken(credential)
              .then(firebaseIdToken =>
                dispatch(
                  authAppleLoginRequest({
                    idToken: firebaseIdToken,
                    ...(name && {name}),
                  }),
                ),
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
    const data: AuthRegisterInitRequest = {
      email: registerEmail,
      fullName: registerName.trim(),
    };

    dispatch(authRegisterInitRequest(data))
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
        start();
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
    dispatch(authResendCodeRequest({email: registerEmail}))
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
        start();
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
    const data: AuthRegisterVerifyRequest = {
      code: verificationCode,
      email: registerEmail,
    };

    dispatch(authRegisterVerifyRequest(data))
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
        setRegisterPotentialToken(res.data.potentialToken);
        pagerRef.current?.setPage(page + 1);
      })
      .catch((err: AppError) => {
        setErrorCode(err.message);
      })
      .finally(() => setLoadingType(''));
  };

  const onPasswordSet = () => {
    setErrorPassword('');
    setLoadingType('setPassword');
    screenLog.warn('data', password, registerEmail);
    dispatch(
      authRegisterCompleteRequest({
        password,
        potentialToken: registerPotentialToken,
      }),
    )
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
      })
      .catch((err: AppError) => {
        setErrorPassword(err.message);
      })
      .finally(() => setLoadingType(''));
  };

  return {
    appleSupported,
    consentApply,
    errorCode,
    errorCredentials,
    errorPassword,
    errorSocial,
    googleSupported,
    isRunning,
    loadingType,
    onApplePressed,
    onConfirmCodePressed,
    onCreateAccountPressed,
    onGooglePressed,
    onPasswordChange,
    onPasswordSet,
    onRepeatPasswordChange,
    onResendCodePressed,
    onSendCodePressed,
    page,
    pagerRef,
    password,
    registerEmail,
    registerName,
    repeatPassword,
    setConsentApply,
    setErrorSocial,
    setPage,
    setRegisterEmail,
    setRegisterName,
    setVerificationCode,
    timeString,
    verificationCode,
  };
};

export default useSignUpPagerController;
