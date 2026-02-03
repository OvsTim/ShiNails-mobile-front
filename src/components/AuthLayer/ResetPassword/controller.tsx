import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {AuthPasswordForgotRequest} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {authPasswordForgotRequest} from 'appRedux/thunks';
import {useTranslation} from 'react-i18next';

type CreditalType = 'phone' | 'email';
const useResetPasswordController = () => {
  const dispatch = useAppDispatch();
  const [creditalType, setCreditalType] = useState<CreditalType>('phone');
  const [resetPhone, setResetPhone] = useState<string>('');
  const [resetEmail, setResetEmail] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const {t} = useTranslation(['signUp']);
  const navigation = useNavigation();

  const onResetPressed = () => {
    if (loading) {
      return;
    }

    setError('');
    setLoading(true);
    const data: AuthPasswordForgotRequest =
      creditalType === 'phone'
        ? {phoneNumber: resetPhone}
        : {email: resetEmail};

    if (creditalType === 'email') {
      dispatch(authPasswordForgotRequest(data))
        .then(unwrapResult)
        .then(res => {
          console.log('res', res);
          navigation.navigate('ResetCode', {
            type: creditalType,
            value: creditalType === 'email' ? resetEmail : resetPhone,
          });
        })
        .catch(err => {
          console.log(err);
          setError(t('signUp:error'));
        })
        .finally(() => setLoading(false));
    }
  };

  return {
    creditalType,
    error,
    loading,
    onResetPressed,
    resetEmail,
    resetPhone,
    setCreditalType,
    setResetEmail,
    setResetPhone,
  };
};

export default useResetPasswordController;
