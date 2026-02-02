import {
  authAppleLoginRequestScheme,
  authEmailLoginRequestScheme,
  authEmailRegisterRequestScheme,
  authEmailResend2faCodeRequestScheme,
  authEmailVerify2faRequestScheme,
  authGoogleLoginRequestScheme,
  authPasswordForgotRequestScheme,
  authPasswordResetRequestScheme,
  authPasswordVerifyCodeRequestScheme,
  authPhoneSendCodeRequestScheme,
  authPhoneSendCodeResponseScheme,
  authPhoneVerifyCodeRequestScheme,
  authPhoneVerifyCodeResponseScheme,
  authRefreshTokenScheme,
} from 'scheme/auth.ts';
import {z} from 'zod';

type AuthEmailRegisterRequest = z.infer<typeof authEmailRegisterRequestScheme>;
type AuthEmailLoginRequest = z.infer<typeof authEmailLoginRequestScheme>;
type AuthEmailVerify2FaRequest = z.infer<
  typeof authEmailVerify2faRequestScheme
>;
type AuthEmailResend2FaCodeRequest = z.infer<
  typeof authEmailResend2faCodeRequestScheme
>;
type AuthPasswordForgotRequest = z.infer<
  typeof authPasswordForgotRequestScheme
>;
type AuthPasswordVerifyCodeRequest = z.infer<
  typeof authPasswordVerifyCodeRequestScheme
>;

type AuthPasswordResetRequest = z.infer<typeof authPasswordResetRequestScheme>;
type AuthGoogleLoginRequest = z.infer<typeof authGoogleLoginRequestScheme>;
type AuthAppleLoginRequest = z.infer<typeof authAppleLoginRequestScheme>;
type AuthPhoneSendCodeRequest = z.infer<typeof authPhoneSendCodeRequestScheme>;
type AuthPhoneSendCodeResponse = z.infer<
  typeof authPhoneSendCodeResponseScheme
>;
type AuthPhoneVerifyCodeRequest = z.infer<
  typeof authPhoneVerifyCodeRequestScheme
>;

type AuthPhoneVerifyCodeResponse = z.infer<
  typeof authPhoneVerifyCodeResponseScheme
>;
type AuthRefreshTokenRequest = z.infer<typeof authRefreshTokenScheme>;

export type {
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
  AuthPhoneVerifyCodeResponse,
  AuthRefreshTokenRequest,
};
