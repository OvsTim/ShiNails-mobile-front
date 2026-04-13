import {useEffect, useState} from 'react';
import {Platform} from 'react-native';
import {appleAuthAndroid} from '@invertase/react-native-apple-authentication';
import GoogleSignin from '@novastera-oss/rn-google-signin';
import auth, {type FirebaseAuthTypes} from '@react-native-firebase/auth';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {AuthLoginRequest} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {
  authAppleLoginRequest,
  authGoogleLoginRequest,
  authLoginRequest,
} from 'appRedux/thunks';
import {useTranslation} from 'react-i18next';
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

const useLoginController = () => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation(['login', 'signUp', 'common']);
  const [login, setLogin] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [appleSupported, setAppleSupported] = useState<boolean>(false);
  const [googleSupported, setGoogleSupported] = useState<boolean>(false);

  const navigation = useNavigation();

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

  const onLoginPressed = () => {
    if (loading) {
      return;
    }

    setError('');

    const data: AuthLoginRequest = {password, email: login};

    setLoading(true);

    dispatch(authLoginRequest(data))
      .then(unwrapResult)
      .then(() => {
        navigation.navigate('ConfirmContact', {
          cred: 'email',
          value: login,
        });
      })
      .catch((err: AppError) => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  };

  const onGooglePressed = () => {
    setError('');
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
              setError(err.message);
            });
        } else {
          setError(t('common:socialAuthFailed'));
        }
      })
      .catch((err: AppError) => {
        setError(err.message);
      });
  };

  const onApplePressed = () => {
    setError('');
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
                setError(err.message);
              });
          } else {
            setError(t('common:socialAuthFailed'));
          }
        })
        .catch((err: AppError) => {
          setError(err.message);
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
                setError(err.message);
              });
          } else {
            setError(t('common:socialAuthFailed'));
          }
        })
        .catch((err: AppError) => {
          setError(err.message);
        });
    }
  };

  return {
    appleSupported,
    error,
    googleSupported,
    loading,
    login,
    onApplePressed,
    onGooglePressed,
    onLoginPressed,
    password,
    setLogin,
    setPassword,
  };
};

export default useLoginController;
