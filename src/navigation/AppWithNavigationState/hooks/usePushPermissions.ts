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

    resolve(enabled);
  });
};

export const usePushPermissions = () => {
  return {requestUserPermission};
};
