import {useCallback, useMemo, useState} from 'react';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {signIn} from 'appRedux/thunks';
import {useKeyboard} from 'hooks';

const useAuthController = () => {
  const dispatch = useAppDispatch();
  const [error, setError] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const [login, setLogin] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const {height: keyboardHeight} = useKeyboard();

  const buttonActive = useMemo(
    () => login?.length && password?.length && !error,
    [error, login?.length, password?.length],
  );

  const onValueChange = useCallback(
    (field: 'login' | 'password', value: string) => {
      setError(false);
      if (field === 'password') {
        setPassword(value);
      } else {
        setLogin(value);
      }
    },
    [],
  );

  const onButtonPress = useCallback(() => {
    setLoading(true);
    if (login?.toLowerCase() === 'error') {
      setError(true);
      setLoading(false);
      return;
    }

    dispatch(signIn({login: login, password: password}))
      .then(unwrapResult)
      .finally(() => setLoading(false));
  }, [dispatch, login, password]);
  // const {setError} = useHandleError();
  //
  // const [loading, setLoading] = useState<boolean>(false);
  // const [counter, setCounter] = useState<number>(1);
  //
  // const onPressChangeLanguage = () =>
  //   i18n.changeLanguage(i18n.language === 'en' ? 'ru' : 'en');
  //
  // const onPressCounter = () => setCounter(prevState => prevState + 1);
  //
  // const onPressAuth = () => dispatch(setAuthData({}));
  //
  // const getImageRequest = useCallback(() => {
  //   setLoading(true);
  //   dispatch(fetchAirportsList())
  //     .then(unwrapResult)
  //     .then(originalPromiseResult => {
  //       Alert.alert(
  //         'originalPromiseResult',
  //         JSON.stringify(originalPromiseResult),
  //       );
  //     })
  //     .catch(setError)
  //     .finally(() => setTimeout(setLoading, 1000, false));
  // }, [dispatch, setError]);
  //
  // const getImageErrorRequest = useCallback(() => {
  //   dispatch(fetchAirportsWithError()).then(unwrapResult).catch(setError);
  // }, [dispatch, setError]);
  //
  // const getImageValidationErrorRequest = useCallback(() => {
  //   dispatch(fetchAirportsWithValidationError())
  //     .then(unwrapResult)
  //     .catch(setError);
  // }, [dispatch, setError]);

  return {
    buttonActive,
    error,
    keyboardHeight,
    loading,
    login,
    onButtonPress,
    onValueChange,
    password,
  };
};

export default useAuthController;
