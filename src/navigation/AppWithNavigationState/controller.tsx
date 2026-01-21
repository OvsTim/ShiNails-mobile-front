import {useEffect, useRef} from 'react';
import SplashScreen from '@nfsmonstr/react-native-splash-screen';
import {useNavigationContainerRef} from '@react-navigation/native';
import {APP_SETTINGS} from 'appRedux/storage';
import {RootStackParamList} from 'navigation/Navigator';
import {SystemBarsProps} from 'react-native-edge-to-edge';
import {useMMKVString} from 'react-native-mmkv';
import {MMMKVString} from 'types/index';
import {base_url} from 'utils/enviroment.ts';
import {screenLog} from 'utils/logging';

const useAppWithNavigationStateController = () => {
  useEffect(() => {
    console.log('useEffect splash');
    SplashScreen.hide();
    console.log('baseUrl',base_url)
  }, []);
  const routeNameRef = useRef<string | undefined>('');
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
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

  const barColor: SystemBarsProps['style'] = (
    theme === 'dark' ? 'light' : 'dark'
  ) as SystemBarsProps['style'];

  return {barColor, onReady, onStateChange, ref: navigationRef};
};

export default useAppWithNavigationStateController;
