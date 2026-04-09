import {useCallback, useEffect, useRef} from 'react';
import {
  getAnalytics,
  setAnalyticsCollectionEnabled,
} from '@react-native-firebase/analytics';
import {
  getMessaging,
  FirebaseMessagingTypes,
  onTokenRefresh,
  onMessage,
  onNotificationOpenedApp,
  getInitialNotification,
} from '@react-native-firebase/messaging';
import {NavigationContainerRefWithCurrent} from '@react-navigation/native';
// import * as Sentry from '@sentry/react-native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {postUserFcmTokenRequest} from 'appRedux/thunks';
import {setFcmToken} from 'appRedux/UserDataSlice';
import {env} from 'utils/enviroment.ts';

/** Push notification data payload (FCM sends values as strings). */
export type PushNotificationData = {
  type?: string;
  id?: string;
  appointmentId?: string;
  specialistId?: string;
};

const analytics = getAnalytics();
const messaging = getMessaging();
export const useFirebase = (
  navigationRef: NavigationContainerRefWithCurrent<ReactNavigation.RootParamList>,
) => {
  const dispatch = useAppDispatch();
  const channelId = useRef<string>('');
  const isAuthenticated = useAppSelector(
    state => state.data.isAuthenticated ?? false,
  );
  const fcmToken = useAppSelector(state => state.data.fcmToken);
  const lastSentTokenRef = useRef<string | null>(null);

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
    setAnalyticsCollectionEnabled(analytics, env === 'prod');
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      lastSentTokenRef.current = null;
      return;
    }

    if (!fcmToken || lastSentTokenRef.current === fcmToken) return;
    lastSentTokenRef.current = fcmToken;
    dispatch(postUserFcmTokenRequest(fcmToken));
  }, [dispatch, isAuthenticated, fcmToken]);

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
    (data: PushNotificationData) => {
      const type = data?.type ?? '';
      checkNavigation(navigationRef).then(() => {
        if (type === 'reminder' || type === 'promo') {
          navigationRef.current?.navigate('TabStack', {screen: 'Main'});
          return;
        }

        if (type === 'review') {
          const appointmentIdRaw = data?.appointmentId;
          const specialistIdRaw = data?.specialistId;
          if (appointmentIdRaw == null || specialistIdRaw == null) {
            return;
          }

          const appointmentId = Number(appointmentIdRaw);
          const specialistId = Number(specialistIdRaw);
          if (
            !Number.isFinite(appointmentId) ||
            !Number.isFinite(specialistId)
          ) {
            return;
          }

          navigationRef.current?.navigate('LeaveFeedback', {
            appointmentId,
            specialistId,
          });
        }
      });
    },
    [checkNavigation, navigationRef],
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
      if (!isAuthenticated) return;
      const raw = remoteMessage?.data;
      if (!raw) return;
      const data: PushNotificationData = {
        appointmentId:
          typeof raw.appointmentId === 'string' ? raw.appointmentId : undefined,
        id: typeof raw.id === 'string' ? raw.id : undefined,
        specialistId:
          typeof raw.specialistId === 'string' ? raw.specialistId : undefined,
        type: typeof raw.type === 'string' ? raw.type : undefined,
      };
      handlePressedNotification(data);
    },
    [isAuthenticated, handlePressedNotification],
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
      if (token) dispatch(setFcmToken(token));
    });
  }, [dispatch]);

  useEffect(() => {
    return onMessage(messaging, async _remoteMessage => {
      // Foreground notifications can be displayed here if needed
    });
  }, []);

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
