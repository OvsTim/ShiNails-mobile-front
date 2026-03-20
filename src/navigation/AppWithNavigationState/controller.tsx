import {useEffect, useRef} from 'react';
import SplashScreen from '@nfsmonstr/react-native-splash-screen';
import {getCrashlytics} from '@react-native-firebase/crashlytics';
import {CommonActions, useNavigationContainerRef} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Linking} from 'react-native';
import store from 'appRedux';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {APP_SETTINGS} from 'appRedux/storage';
import {resetBookingSelectionState} from 'appRedux/UserDataSlice';
import {addBookingToCalendarFromState} from 'utils/calendarBooking';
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

  const resetToTabStack = () => {
    navigationRef.current?.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{name: 'TabStack'}],
      }),
    );
  };

  const handlePaymentReturn = () => {
    addBookingToCalendarFromState(store.getState()).then(() => {
      dispatch(resetBookingSelectionState());
      // resetToTabStack();
    });
  };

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

  return {barColor, onReady:()=>{}, onStateChange, ref: navigationRef};
};

export default useAppWithNavigationStateController;
