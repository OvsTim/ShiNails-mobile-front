import {useEffect, useRef} from 'react';
import SplashScreen from '@nfsmonstr/react-native-splash-screen';
import {getCrashlytics} from '@react-native-firebase/crashlytics';
import {useNavigationContainerRef} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {APP_SETTINGS} from 'appRedux/storage';
import {authMeRequestInitial} from 'appRedux/thunks';
import {useFirebase} from 'navigation/AppWithNavigationState/hooks/useFirebase.ts';
import {RootStackParamList} from 'navigation/Navigator';
import {SystemBarsProps} from 'react-native-edge-to-edge';
import {useMMKVString} from 'react-native-mmkv';
import {MMMKVString} from 'types/index';

const crashlytics = getCrashlytics();

const useAppWithNavigationStateController = () => {
  const isAuthenticated = useAppSelector(
    state => state.data.isAuthenticated || false,
  );
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(authMeRequestInitial())
        .then(unwrapResult)
        .then(_ => SplashScreen.hide())
        .catch(_ => SplashScreen.hide());
    } else SplashScreen.hide();

    // setTimeout(() => crash(crashlytics), 1000);
  }, [dispatch, isAuthenticated]);
  const routeNameRef = useRef<string | undefined>('');
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  useFirebase(navigationRef);
  const [theme] = useMMKVString(APP_SETTINGS.theme) as MMMKVString<
    'dark' | 'light'
  >;

  const onReady = () => {
    if (navigationRef.current !== null) {
      routeNameRef.current = navigationRef.current?.getCurrentRoute()?.name;
    }
  };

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

  return {barColor, onReady, onStateChange, ref: navigationRef};
};

export default useAppWithNavigationStateController;
