import {
  appleAuth,
  appleAuthAndroid,
  type AppleRequestResponse,
  type AppleRequestResponseFullName,
  type AndroidSigninResponse,
} from '@invertase/react-native-apple-authentication';
import GoogleSignin from '@novastera-oss/rn-google-signin';
import 'react-native-get-random-values';
import {v4 as uuid} from 'uuid';
import NativeRNConfig from '../../specs/NativeRNConfig.ts';
type GoogleConfigureResult = Awaited<ReturnType<typeof GoogleSignin.configure>>;
export default GoogleConfigureResult;
export type GoogleUserInfo = Awaited<ReturnType<typeof GoogleSignin.signIn>>;
const env = NativeRNConfig.getENV();

const trimJoinNameParts = (
  parts: (string | null | undefined)[],
): string | undefined => {
  const s = parts
    .map(p => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean)
    .join(' ')
    .trim();
  return s || undefined;
};

/** Snapshot for logs only — no id tokens or auth codes. */
export const appleAndroidAuthDebugPayload = (
  res: AndroidSigninResponse,
  derivedNameForRequest: string | undefined,
) =>
  ({
    derivedNameForRequest: derivedNameForRequest ?? null,
    hasAuthCode: Boolean(res.code),
    hasIdToken: Boolean(res.id_token),
    noncePresent: Boolean(res.nonce),
    platform: 'android' as const,
    provider: 'apple' as const,
    state: res.state,
    user: res.user
      ? {
          email: res.user.email ?? null,
          firstName: res.user.name?.firstName ?? null,
          lastName: res.user.name?.lastName ?? null,
        }
      : null,
  } as const);

export const appleIOSAuthDebugPayload = (
  res: AppleRequestResponse,
  derivedNameForRequest: string | undefined,
) =>
  ({
    appleUserId: res.user,
    authorizedScopes: res.authorizedScopes,
    derivedNameForRequest: derivedNameForRequest ?? null,
    email: res.email,
    fullName: res.fullName,
    hasAuthorizationCode: Boolean(res.authorizationCode),
    hasIdentityToken: Boolean(res.identityToken),
    platform: 'ios' as const,
    provider: 'apple' as const,
    realUserStatus: res.realUserStatus,
    state: res.state,
  } as const);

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

export const appleLoginiOS = () => {
  return appleAuth.performRequest({
    requestedOperation: appleAuth.Operation.LOGIN,
    requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
  });
};

export const displayNameFromAppleAndroid = (
  res: AndroidSigninResponse,
): string | undefined => {
  const fn = res.user?.name?.firstName;
  const ln = res.user?.name?.lastName;
  return trimJoinNameParts([fn, ln]);
};

export const displayNameFromAppleFullName = (
  fullName: AppleRequestResponseFullName | null,
): string | undefined => {
  if (!fullName) {
    return undefined;
  }

  return trimJoinNameParts([
    fullName.givenName,
    fullName.middleName,
    fullName.familyName,
  ]);
};

export const displayNameFromGoogleSignIn = (
  res: GoogleUserInfo,
): string | undefined => {
  const fromName = res.user.name?.trim();
  if (fromName) {
    return fromName;
  }

  return trimJoinNameParts([res.user.givenName, res.user.familyName]);
};

export const googleAuthDebugPayload = (
  res: GoogleUserInfo,
  derivedNameForRequest: string | undefined,
) =>
  ({
    derivedNameForRequest: derivedNameForRequest ?? null,
    hasIdToken: Boolean(res.idToken),
    provider: 'google' as const,
    scopes: res.scopes,
    user: {
      email: res.user.email,
      familyName: res.user.familyName ?? null,
      givenName: res.user.givenName ?? null,
      id: res.user.id,
      name: res.user.name,
      photo: res.user.photo ?? null,
    },
  } as const);

export const googleInit = (): void => {
  return GoogleSignin.configure({
    iosClientId:
      env === 'dev'
        ? '887000539220-vobo3nuqihofs5go7g994nes721cn2qn.apps.googleusercontent.com'
        : '887000539220-ttivlcavhrmmdkfnojd4b4mvlks8cj1q.apps.googleusercontent.com',
  });
};

export const googleLogin = (): Promise<GoogleUserInfo> => {
  return GoogleSignin.signIn({});
};
