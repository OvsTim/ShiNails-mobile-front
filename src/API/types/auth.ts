import {
  authAnonymousLoginRequestScheme,
  authAppleLoginRequestScheme,
  authRegisterVerifyRequestScheme,
  authRegisterInitRequestScheme,
  authGoogleLoginRequestScheme,
  authPasswordForgotRequestScheme,
  authPasswordResetRequestScheme,
  authPasswordVerifyCodeRequestScheme,
  authRegisterVerifyCodeResponseScheme,
  authRefreshTokenScheme,
  authRegisterCompleteRequestScheme,
  authResendCodeRequestScheme,
  authLoginRequestScheme,
  authVerifyRequestScheme,
  authRegisterVerifyResponseScheme,
  authLoginResponseScheme,
  authPasswordVerifyCodeResponseScheme,
  userResponseScheme,
  authMeResponseScheme,
} from 'scheme/auth.ts';
import {z} from 'zod';

type AuthRegisterInitRequest = z.infer<typeof authRegisterInitRequestScheme>;
type AuthRegisterVerifyResponse = z.infer<
  typeof authRegisterVerifyResponseScheme
>;
type AuthRegisterVerifyCodeResponse = z.infer<
  typeof authRegisterVerifyCodeResponseScheme
>;
type AuthRegisterVerifyRequest = z.infer<
  typeof authRegisterVerifyRequestScheme
>;
type AuthRegisterCompleteRequest = z.infer<
  typeof authRegisterCompleteRequestScheme
>;
type AuthResendCodeRequest = z.infer<typeof authResendCodeRequestScheme>;
type AuthVerifyRequest = z.infer<typeof authVerifyRequestScheme>;
type AuthLoginRequest = z.infer<typeof authLoginRequestScheme>;
type AuthLoginResponse = z.infer<typeof authLoginResponseScheme>;
type AuthPasswordForgotRequest = z.infer<
  typeof authPasswordForgotRequestScheme
>;
type AuthPasswordVerifyCodeRequest = z.infer<
  typeof authPasswordVerifyCodeRequestScheme
>;

type AuthPasswordResetRequest = z.infer<typeof authPasswordResetRequestScheme>;
type AuthGoogleLoginRequest = z.infer<typeof authGoogleLoginRequestScheme>;
type AuthAnonymousLoginRequest = z.infer<
  typeof authAnonymousLoginRequestScheme
>;
type AuthAppleLoginRequest = z.infer<typeof authAppleLoginRequestScheme>;

type AuthRefreshTokenRequest = z.infer<typeof authRefreshTokenScheme>;
type AuthPasswordVerifyCodeResponse = z.infer<
  typeof authPasswordVerifyCodeResponseScheme
>;

type User = z.infer<typeof userResponseScheme>;
type AuthMeResponse = z.infer<typeof authMeResponseScheme>;

export type {
  AuthAnonymousLoginRequest,
  AuthAppleLoginRequest,
  AuthGoogleLoginRequest,
  AuthLoginRequest,
  AuthLoginResponse,
  AuthMeResponse,
  AuthPasswordForgotRequest,
  AuthPasswordResetRequest,
  AuthPasswordVerifyCodeRequest,
  AuthPasswordVerifyCodeResponse,
  AuthRefreshTokenRequest,
  AuthRegisterCompleteRequest,
  AuthRegisterInitRequest,
  AuthRegisterVerifyCodeResponse,
  AuthRegisterVerifyRequest,
  AuthRegisterVerifyResponse,
  AuthResendCodeRequest,
  AuthVerifyRequest,
  User,
};
