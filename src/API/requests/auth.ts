import {axiosApiInstance} from 'api/index.ts';
import {
  AuthAnonymousLoginRequest,
  AuthAppleLoginRequest,
  AuthRegisterVerifyRequest,
  AuthRegisterInitRequest,
  AuthGoogleLoginRequest,
  AuthPasswordForgotRequest,
  AuthPasswordResetRequest,
  AuthPasswordVerifyCodeRequest,
  AuthRefreshTokenRequest,
  AuthRegisterCompleteRequest,
  AuthResendCodeRequest,
  AuthLoginRequest,
  AuthVerifyRequest,
  AuthRegisterVerifyResponse,
  AuthLoginResponse,
  AuthPasswordVerifyCodeResponse,
  AuthRegisterVerifyCodeResponse,
  AuthMeResponse,
  User,
} from 'api/types';

const authRegisterInit = async (data: AuthRegisterInitRequest) =>
  axiosApiInstance.post('auth/register/init', data, {isUnauthorized: true});

const authRegisterVerify = async (data: AuthRegisterVerifyRequest) =>
  axiosApiInstance.post('auth/register/verify', data, {isUnauthorized: true});

const authRegisterComplete = async (data: AuthRegisterCompleteRequest) =>
  axiosApiInstance.post('auth/register/complete', data);

const authResendCode = async (data: AuthResendCodeRequest) =>
  axiosApiInstance.post('auth/resend-code', data, {isUnauthorized: true});

const authLogin = async (data: AuthLoginRequest) =>
  axiosApiInstance.post<AuthLoginResponse>('auth/login', data, {
    isUnauthorized: true,
  });
const authVerify = async (data: AuthVerifyRequest) =>
  axiosApiInstance.post<AuthRegisterVerifyResponse>('auth/verify-2fa', data, {
    isUnauthorized: true,
  });

const authPasswordForgot = async (data: AuthPasswordForgotRequest) =>
  axiosApiInstance.post('auth/password/forgot', data, {isUnauthorized: true});

const authPasswordVerifyCode = async (data: AuthPasswordVerifyCodeRequest) =>
  axiosApiInstance.post<AuthPasswordVerifyCodeResponse>(
    'auth/password/verify-code',
    data,
    {isUnauthorized: true},
  );

const authPasswordReset = async (data: AuthPasswordResetRequest) =>
  axiosApiInstance.post('auth/password/reset', data, {isUnauthorized: true});

const authGoogleLogin = async (data: AuthGoogleLoginRequest) =>
  axiosApiInstance.post<AuthRegisterVerifyCodeResponse>(
    'auth/google/login',
    data,
    {isUnauthorized: true},
  );

const authAnonymousLogin = async (data: AuthAnonymousLoginRequest) =>
  axiosApiInstance.post<AuthRegisterVerifyCodeResponse>(
    'auth/anonymous/login',
    data,
    {isUnauthorized: true},
  );

const authAppleLogin = async (data: AuthAppleLoginRequest) =>
  axiosApiInstance.post<AuthRegisterVerifyCodeResponse>(
    'auth/apple/login',
    data,
    {isUnauthorized: true},
  );

const authRefreshToken = async (data: AuthRefreshTokenRequest) =>
  axiosApiInstance.post('auth/refresh-token', data, {isRefresh: true});

const authLogout = async () =>
  axiosApiInstance.post('auth/logout', {}, {isLogout: true});

const authMe = async () => axiosApiInstance.get<AuthMeResponse>('auth/me');
const authMePatch = async (data: Partial<User>) =>
  axiosApiInstance.patch<AuthMeResponse>('auth/me', data);

const authChangePassword = async (data: {
  oldPassword: string;
  newPassword: string;
}) => axiosApiInstance.post('auth/change-password', data, {isLogout: true});

const signOut = async () =>
  new Promise<void>(resolve => setTimeout(resolve, 1000));

export {
  authAnonymousLogin,
  authAppleLogin,
  authChangePassword,
  authGoogleLogin,
  authLogin,
  authLogout,
  authMe,
  authMePatch,
  authPasswordForgot,
  authPasswordReset,
  authPasswordVerifyCode,
  authRefreshToken,
  authRegisterComplete,
  authRegisterInit,
  authRegisterVerify,
  authResendCode,
  authVerify,
  signOut,
};
