import {PermissionsAndroid, Platform} from 'react-native';
import {
  AuthorizationStatus,
  getMessaging,
  requestPermission,
} from '@react-native-firebase/messaging';
const messaging = getMessaging();
const requestUserPermission = async (): Promise<boolean> => {
  return new Promise<boolean>(async resolve => {
    const authStatus = await requestPermission(messaging);
    let enabled =
      authStatus === AuthorizationStatus.AUTHORIZED ||
      authStatus === AuthorizationStatus.PROVISIONAL;
    //Начиная с 33 андроида надо руками запрашивать разрешение
    if (Platform.OS === 'android' && Platform.constants?.Version >= 33) {
      enabled &&=
        (await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        )) === 'granted';
    }

    resolve(enabled);
  });
};

export const usePushPermissions = () => {
  return {requestUserPermission};
};
