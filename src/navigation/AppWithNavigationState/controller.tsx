import {useEffect, useRef} from 'react';
import SplashScreen from '@nfsmonstr/react-native-splash-screen';
import {useNavigationContainerRef} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import storage, {AUTH_SETTINGS} from 'appRedux/storage';
import {authMeRequestInitial, quizPositionRequest} from 'appRedux/thunks';
import {setPassedQuiz} from 'appRedux/UserDataSlice';
import {useFirebase} from 'navigation/AppWithNavigationState/hooks/useFirebase.ts';
import {RootStackParamList} from 'navigation/Navigator';
import {SystemBarsProps} from 'react-native-edge-to-edge';

const useAppWithNavigationStateController = () => {
  const isAuthenticated = useAppSelector(
    state => state.data.isAuthenticated || false,
  );
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!isAuthenticated) {
      dispatch(setPassedQuiz(false));
      SplashScreen.hide();
      return;
    }

    const token = storage.getString(AUTH_SETTINGS.ACCESS_TOKEN);
    if (!token) {
      dispatch(setPassedQuiz(false));
      SplashScreen.hide();
      return;
    }

    Promise.all([
      dispatch(authMeRequestInitial()).then(unwrapResult),
      dispatch(quizPositionRequest()).then(unwrapResult),
    ])
      .then(_ => SplashScreen.hide())
      .catch(_ => SplashScreen.hide());
  }, [dispatch, isAuthenticated]);
  const routeNameRef = useRef<string | undefined>('');
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  useFirebase(navigationRef);

  // useEffect(() => {
  //   const handleUrl = (event: {url: string}) => {
  //     if (event.url.startsWith('shinails://')) {
  //       handlePaymentReturn();
  //     }
  //   };
  //   const subscription = Linking.addEventListener('url', handleUrl);
  //   return () => subscription.remove();
  // }, []);

  // const onReady = () => {
  //   if (navigationRef.current !== null) {
  //     routeNameRef.current = navigationRef.current?.getCurrentRoute()?.name;
  //   }
  //   Linking.getInitialURL().then(url => {
  //     if (url?.startsWith('shinails://')) {
  //       handlePaymentReturn();
  //     }
  //   });
  // };

  const onStateChange = () => {
    const previousRouteName = routeNameRef.current;
    const currentRouteName = navigationRef.current?.getCurrentRoute()?.name;

    if (previousRouteName !== currentRouteName) {
      //analytics
      /*
      * await logEvent(analytics, 'screen_view' as string, {
        screen_class: currentRouteName,
        screen_name: currentRouteName,
      });
      * */
    }

    routeNameRef.current = currentRouteName;
  };

  const barColor: SystemBarsProps['style'] =
    // theme === 'dark' ? 'light' : 'dark'
    'dark' as SystemBarsProps['style'];

  return {barColor, onStateChange, onReady: () => {}, ref: navigationRef};
};

export default useAppWithNavigationStateController;
