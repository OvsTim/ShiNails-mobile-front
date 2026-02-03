import {axiosApiInstance} from 'api/index.ts';
import {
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
} from 'api/types';

const authRegisterInit = async (data: AuthRegisterInitRequest) =>
  axiosApiInstance.post('auth/register/init', data);

const authRegisterVerify = async (data: AuthRegisterVerifyRequest) =>
  axiosApiInstance.post('auth/register/verify', data);

const authRegisterComplete = async (data: AuthRegisterCompleteRequest) =>
  axiosApiInstance.post('auth/register/complete', data);

const authResendCode = async (data: AuthResendCodeRequest) =>
  axiosApiInstance.post('auth/resend-code', data);

const authLogin = async (data: AuthLoginRequest) =>
  axiosApiInstance.post<AuthLoginResponse>('auth/login', data);
const authVerify = async (data: AuthVerifyRequest) =>
  axiosApiInstance.post<AuthRegisterVerifyResponse>('auth/verify-2fa', data);

const authPasswordForgot = async (data: AuthPasswordForgotRequest) =>
  axiosApiInstance.post('auth/password/forgot', data);

const authPasswordVerifyCode = async (data: AuthPasswordVerifyCodeRequest) =>
  axiosApiInstance.post<AuthPasswordVerifyCodeResponse>(
    'auth/password/verify-code',
    data,
  );

const authPasswordReset = async (data: AuthPasswordResetRequest) =>
  axiosApiInstance.post('auth/password/reset', data);

const authGoogleLogin = async (data: AuthGoogleLoginRequest) =>
  axiosApiInstance.post('auth/google/login', data);

const authAppleLogin = async (data: AuthAppleLoginRequest) =>
  axiosApiInstance.post('auth/apple/login', data);

const authRefreshToken = async (data: AuthRefreshTokenRequest) =>
  axiosApiInstance.post('auth/refresh-token', data);

const refresh = async (_: AuthRefreshTokenRequest) => {
  new Promise<void>(resolve => setTimeout(resolve, 1000));
};

const signOut = async () =>
  new Promise<void>(resolve => setTimeout(resolve, 1000));

export {
  authAppleLogin,
  authGoogleLogin,
  authLogin,
  authPasswordForgot,
  authPasswordReset,
  authPasswordVerifyCode,
  authRefreshToken,
  authRegisterComplete,
  authRegisterInit,
  authRegisterVerify,
  authResendCode,
  authVerify,
  refresh,
  signOut,
};
