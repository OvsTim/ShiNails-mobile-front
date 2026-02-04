import {useCallback, useEffect, useRef} from 'react';
import {
  getAnalytics,
  setAnalyticsCollectionEnabled,
} from '@react-native-firebase/analytics';
import {
  getMessaging,
  FirebaseMessagingTypes,
  getToken,
  onTokenRefresh,
  onMessage,
  onNotificationOpenedApp,
  getInitialNotification,
} from '@react-native-firebase/messaging';
import {NavigationContainerRefWithCurrent} from '@react-navigation/native';
// import * as Sentry from '@sentry/react-native';
import {useAppDispatch, useAppSelector} from 'appRedux';
// import {setFcmToken} from 'appRedux/UserDataSlice';
import {env} from 'utils/enviroment.ts';
import {usePushPermissions} from './usePushPermissions';

const analytics = getAnalytics();
const messaging = getMessaging();
export const useFirebase = (
  navigationRef: NavigationContainerRefWithCurrent<ReactNavigation.RootParamList>,
) => {
  const dispatch = useAppDispatch();
  const {requestUserPermission} = usePushPermissions();
  const channelId = useRef<string>('');
  const fcmToken = useAppSelector(state => state.data.fcmToken);
  // const authorized = useAppSelector(state => state.data.token);

  // useEffect(() => {
  //   if (authorized && fcmToken) {
  //     console.log('sending fcm token');
  //     dispatch(
  //       registerDevice({
  //         fcmToken,
  //         deviceType:
  //           Platform.select({android: 'ANDROID', ios: 'IOS'}) ?? 'NONE',
  //       }),
  //     );
  //   }
  // }, [authorized, dispatch, fcmToken]);

  const checkNavigation = useCallback(
    (
      navigation: NavigationContainerRefWithCurrent<ReactNavigation.RootParamList>,
    ) => {
      return new Promise(resolve => {
        if (navigation.isReady()) {
          setTimeout(() => {
            resolve(true);
          }, 250);
        } else {
          setTimeout(() => {
            resolve(checkNavigation(navigation));
          }, 250);
        }
      });
    },
    [],
  );

  useEffect(() => {
    const fetchFirebaseToken = async (attempt: number = 0) => {
      if (attempt > 5) {
        // Sentry.captureMessage(
        //   'Failed to fetch firebase token after 5 attempts',
        // );
        return;
      }

      try {
        const token = await getToken(messaging);
        console.log('------------------------------------------------------');
        console.log('firebase token', token);
        console.log('------------------------------------------------------');
        // dispatch(setFcmToken(token));
      } catch (er) {
        console.log('firebaseToken', er);
        setTimeout(() => fetchFirebaseToken(attempt + 1), 2000);
      }
    };

    requestUserPermission().then(enabled => {
      console.log('firebase permission granted', enabled);
      if (enabled) {
        setTimeout(() => fetchFirebaseToken(0), 2000);
      }
    });

    setAnalyticsCollectionEnabled(analytics, env === 'prod');
  }, [dispatch, requestUserPermission]);

  // useEffect(() => {
  //   const setChannelID = async () => {
  //     if (Platform.OS !== 'ios') {
  //       channelId.current = await notifee.createChannel({
  //         id: 'notifications',
  //         importance: AndroidImportance.HIGH,
  //         name: 'Notifications',
  //         sound: 'default',
  //       });
  //     }
  //   };
  //
  //   setChannelID();
  // }, []);

  const handlePressedNotification = useCallback(
    ({type, id}: {type: string; id?: string}) => {
      console.log('handlePress', type, id);
      checkNavigation(navigationRef).then(() => {
        console.log('nav checked');
      });
    },
    [checkNavigation, dispatch, navigationRef],
  );

  // const handleForegroundRemoteMessage = useCallback(
  //   (
  //     remoteMessage: FirebaseMessagingTypes.RemoteMessage,
  //   ): Notification | null => {
  //     if (remoteMessage?.data && /*authorized*/) {
  //       const {type = ''} = remoteMessage.data;
  //       switch (type) {
  //         case 'DEAL':
  //         case 'ARTICLE':
  //           return {
  //             android: {
  //               channelId: channelId.current,
  //               pressAction: {id: `${type}`, launchActivity: 'default'},
  //               smallIcon: 'ic_notification',
  //               sound: 'default',
  //             },
  //             body:
  //               Platform.OS === 'android'
  //                 ? remoteMessage.notification?.body?.replaceAll('\n', '<br>')
  //                 : remoteMessage.notification?.body,
  //             data: remoteMessage.data,
  //             ios: {categoryId: `${type}`, sound: 'default'},
  //             title: remoteMessage.notification?.title,
  //           };
  //       }
  //     }
  //
  //     return null;
  //   },
  //   [authorized],
  // );

  const handleBackgroundMessage = useCallback(
    async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
      console.log('background message', remoteMessage);
      if (remoteMessage?.data /*&& authorized*/) {
        const {type = '', id = ''} = remoteMessage.data;
        handlePressedNotification({id: id as string, type: type as string});
      }
    },
    [/*authorized,*/ handlePressedNotification],
  );

  // const handleNotifeeMessage = useCallback(
  //   (event: Event) => {
  //     console.log('notifee', JSON.stringify(event));
  //     if (event.type === EventType.PRESS && authorized) {
  //       handlePressedNotification({
  //         id: (event.detail?.notification?.data?.id as string) ?? '',
  //         type: (event.detail?.notification?.data?.type as string) ?? '',
  //       });
  //     }
  //   },
  //   [authorized, handlePressedNotification],
  // );

  useEffect(() => {
    return onTokenRefresh(messaging, token => {
      console.log('firebase token refreshed', token);
      // dispatch(setFcmToken(token));
    });
  }, [dispatch]);

  useEffect(
    () => {
      return onMessage(messaging, async remoteMessage => {
        console.log(
          '---------------------------------------------------------',
        );
        console.log('remoteMessage', JSON.stringify(remoteMessage));
        console.log(
          '---------------------------------------------------------',
        );
        // const notification: Notification | null =
        //   handleForegroundRemoteMessage(remoteMessage);
        // try {
        //   notification && (await notifee.displayNotification(notification));
        // } catch (e) {
        //   console.log('er', e);
        // }
      });
    },
    [
      /*handleForegroundRemoteMessage*/
    ],
  );

  useEffect(() => {
    onNotificationOpenedApp(messaging, handleBackgroundMessage);

    getInitialNotification(messaging).then(handleBackgroundMessage);
    // messaging().setBackgroundMessageHandler(handleBackgroundMessage);
  }, [handleBackgroundMessage]);

  // useEffect(() => {
  //   return notifee.onBackgroundEvent(async event => {
  //     handleNotifeeMessage(event);
  //   });
  // }, [handleNotifeeMessage]);
  //
  // useEffect(() => {
  //   return notifee.onForegroundEvent(handleNotifeeMessage);
  // }, [handleNotifeeMessage]);
};
