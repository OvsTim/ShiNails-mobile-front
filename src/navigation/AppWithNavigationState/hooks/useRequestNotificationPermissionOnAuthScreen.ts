import {useEffect, useRef} from 'react';
import {getMessaging, getToken} from '@react-native-firebase/messaging';
import {useAppDispatch} from 'appRedux';
import {setFcmToken} from 'appRedux/UserDataSlice';
import {usePushPermissions} from './usePushPermissions';

const messaging = getMessaging();

let hasRequestedThisSession = false;

/**
 * Request notification permission and fetch FCM token when the user is on the Main tab screen.
 * Runs at most once per app session.
 */
export const useRequestNotificationPermissionOnAuthScreen = () => {
  const dispatch = useAppDispatch();
  const {requestUserPermission} = usePushPermissions();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (hasRequestedThisSession) return;
    hasRequestedThisSession = true;

    const fetchFirebaseToken = async (attempt: number = 0) => {
      if (attempt > 5) return;
      try {
        const token = await getToken(messaging);
        if (mountedRef.current && token) dispatch(setFcmToken(token));
      } catch {
        if (mountedRef.current)
          setTimeout(() => fetchFirebaseToken(attempt + 1), 2000);
      }
    };

    requestUserPermission().then(enabled => {
      if (enabled && mountedRef.current)
        setTimeout(() => fetchFirebaseToken(0), 2000);
    });
  }, [dispatch, requestUserPermission]);
};
