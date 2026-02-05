import {
  appleAuth,
  appleAuthAndroid,
} from '@invertase/react-native-apple-authentication';
import GoogleSignin from '@novastera-oss/rn-google-signin';
import 'react-native-get-random-values';
import {v4 as uuid} from 'uuid';
import {Alert} from 'react-native';
import NativeRNConfig from '../../specs/NativeRNConfig.ts';
type GoogleConfigureResult = Awaited<ReturnType<typeof GoogleSignin.configure>>;
export default GoogleConfigureResult;
export type GoogleUserInfo = Awaited<ReturnType<typeof GoogleSignin.signIn>>;
const env = NativeRNConfig.getENV();


export const appleLoginAndroid = () => {
  const rawNonce = uuid();
  const state = uuid();

  appleAuthAndroid.configure({
    state,
    clientId: 'com.shinails.app-android',
    nonce: rawNonce,
    redirectUri: 'https://shi-nail-spa.firebaseapp.com/__/auth/handler',
    responseType: appleAuthAndroid.ResponseType.ALL,
    scope: appleAuthAndroid.Scope.ALL,
  });

  return appleAuthAndroid.signIn();

};

export const appleLoginiOS =  () => {
  return appleAuth.performRequest({
    requestedOperation: appleAuth.Operation.LOGIN,
    requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
  });
};

export const googleInit = (): void => {
  return GoogleSignin.configure({
    iosClientId:
      env === 'dev'
        ? '887000539220-vobo3nuqihofs5go7g994nes721cn2qn.apps.googleusercontent.com'
        : '887000539220-ttivlcavhrmmdkfnojd4b4mvlks8cj1q.apps.googleusercontent.com'
  });
};

export const googleLogin = (): Promise<GoogleUserInfo> => {
  return GoogleSignin.signIn({});
};
