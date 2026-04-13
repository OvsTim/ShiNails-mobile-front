import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {AuthPasswordForgotRequest} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {authPasswordForgotRequest} from 'appRedux/thunks';
import {AppError} from 'utils/handler.tsx';

const useResetPasswordController = () => {
  const dispatch = useAppDispatch();
  const [resetEmail, setResetEmail] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const navigation = useNavigation();

  const onResetPressed = () => {
    if (loading) {
      return;
    }

    setError('');
    setLoading(true);
    const data: AuthPasswordForgotRequest = {email: resetEmail};

    dispatch(authPasswordForgotRequest(data))
      .then(unwrapResult)
      .then(res => {
        console.log('res', res);
        navigation.navigate('ResetCode', {type: 'email', value: resetEmail});
      })
      .catch((err: AppError) => {
        console.log(err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  };

  return {
    error,
    loading,
    onResetPressed,
    resetEmail,
    setResetEmail,
  };
};

export default useResetPasswordController;
