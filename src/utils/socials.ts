import {appleAuthAndroid} from '@invertase/react-native-apple-authentication';
import GoogleSignin from '@novastera-oss/rn-google-signin';
import 'react-native-get-random-values';
import {v4 as uuid} from 'uuid';
type GoogleConfigureResult = Awaited<ReturnType<typeof GoogleSignin.configure>>;
export default GoogleConfigureResult;
export type GoogleUserInfo = Awaited<ReturnType<typeof GoogleSignin.signIn>>;

export const appleLoginAndroid = async () => {
  const rawNonce = uuid();
  const state = uuid();

  appleAuthAndroid.configure({
    state,
    // The Service ID you registered with Apple
    clientId: 'com.example.client-android',

    nonce: rawNonce,

    redirectUri: 'https://shi-nail-spa.firebaseapp.com/__/auth/handler',

    responseType: appleAuthAndroid.ResponseType.ALL,

    scope: appleAuthAndroid.Scope.ALL,
  });

  // Open the browser window for user sign in
  const response = await appleAuthAndroid.signIn();

  console.log('response', response);
};

export const appleLoginiOS = () => {};

export const googleInit = (): void => {
  return GoogleSignin.configure({});
};

export const googleLogin = (): Promise<GoogleUserInfo> => {
  return GoogleSignin.signIn({});
};
