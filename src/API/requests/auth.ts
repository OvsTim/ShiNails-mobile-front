import {axiosApiInstance} from 'api/index.ts';
import {
  AuthAppleLoginRequest,
  AuthEmailLoginRequest,
  AuthEmailRegisterRequest,
  AuthEmailResend2FaCodeRequest,
  AuthEmailVerify2FaRequest,
  AuthGoogleLoginRequest,
  AuthPasswordForgotRequest,
  AuthPasswordResetRequest,
  AuthPasswordVerifyCodeRequest,
  AuthPhoneSendCodeRequest,
  AuthPhoneSendCodeResponse,
  AuthPhoneVerifyCodeRequest,
  AuthRefreshTokenRequest,
} from 'api/types';

const authEmailRegister = async (data: AuthEmailRegisterRequest) =>
  axiosApiInstance.post('auth/email/register', data);

const authEmailLogin = async (data: AuthEmailLoginRequest) =>
  axiosApiInstance.post('auth/email/login', data);

const authEmailVerify2FA = async (data: AuthEmailVerify2FaRequest) =>
  axiosApiInstance.post('auth/email/verify-2fa', data);

const authEmailResend2FACode = async (data: AuthEmailResend2FaCodeRequest) =>
  axiosApiInstance.post('auth/email/resend-2fa-code', data);

const authPasswordForgot = async (data: AuthPasswordForgotRequest) =>
  axiosApiInstance.post('auth/password/forgot', data);

const authPasswordVerifyCode = async (data: AuthPasswordVerifyCodeRequest) =>
  axiosApiInstance.post('auth/password/verify-code', data);

const authPasswordReset = async (data: AuthPasswordResetRequest) =>
  axiosApiInstance.post('auth/password/reset', data);

const authGoogleLogin = async (data: AuthGoogleLoginRequest) =>
  axiosApiInstance.post('auth/google/login', data);

const authAppleLogin = async (data: AuthAppleLoginRequest) =>
  axiosApiInstance.post('auth/apple/login', data);

const authPhoneSendCode = async (data: AuthPhoneSendCodeRequest) =>
  axiosApiInstance.post<AuthPhoneSendCodeResponse>(
    'auth/phone/send-code',
    data,
  );

const authPhoneVerifyCode = async (data: AuthPhoneVerifyCodeRequest) =>
  axiosApiInstance.post('auth/phone/verify-code', data);

const authRefreshToken = async (data: AuthRefreshTokenRequest) =>
  axiosApiInstance.post('auth/refresh-token', data);

const refresh = async (_: AuthRefreshTokenRequest) => {
  new Promise<void>(resolve => setTimeout(resolve, 1000));
};

const signOut = async () =>
  new Promise<void>(resolve => setTimeout(resolve, 1000));

export {
  authAppleLogin,
  authEmailLogin,
  authEmailRegister,
  authEmailResend2FACode,
  authEmailVerify2FA,
  authGoogleLogin,
  authPasswordForgot,
  authPasswordReset,
  authPasswordVerifyCode,
  authPhoneSendCode,
  authPhoneVerifyCode,
  authRefreshToken,
  refresh,
  signOut,
};
