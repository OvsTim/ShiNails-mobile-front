import {useState} from 'react';
import {Platform} from 'react-native';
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
import {screenLog} from 'utils/logging';
import {
  appleLoginAndroid,
  appleLoginiOS,
  googleInit,
  googleLogin,
} from 'utils/socials.ts';
import {validateEmail} from 'utils/textUtils.ts';

const useLoginController = () => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation(['login', 'signUp']);
  const [login, setLogin] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const navigation = useNavigation();

  const onLoginPressed = () => {
    if (loading) {
      return;
    }

    setError('');

    const data: AuthLoginRequest = validateEmail(login)
      ? {password, email: login}
      : {password, phoneNumber: login};

    setLoading(true);

    dispatch(authLoginRequest(data))
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
        navigation.navigate('ConfirmContact', {
          cred: validateEmail(login) ? 'email' : 'phone',
          uid: res.uid,
          value: login,
        });
      })
      .catch(err => {
        setError(t('login:errorLogin'));
        console.log(err);
      })
      .finally(() => setLoading(false));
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

  return {
    error,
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
