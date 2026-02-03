import {useState} from 'react';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {authPasswordForgotRequest} from 'appRedux/thunks';
import {useTranslation} from 'react-i18next';
import {useNavigation} from '@react-navigation/native';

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
    setLoading(true)
    if (creditalType === 'email') {
      dispatch(authPasswordForgotRequest({email: resetEmail}))
        .then(unwrapResult)
        .then(res => {
          console.log('res', res);
          navigation.navigate('ResetCode', {type: 'email', value: resetEmail});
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
