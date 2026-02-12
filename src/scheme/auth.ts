import {z} from 'zod';

const signInRequestScheme = z.object({
  login: z.string(),
  password: z.string(),
});

const signInResponseScheme = z.object({
  access_token: z.jwt(),
  refresh_token: z.jwt(),
});

const refreshRequestScheme = z.object({
  refresh_token: z.jwt(),
});

const refreshResponseScheme = signInResponseScheme;

const authAppleLoginRequestScheme = z.object({
  authorizationCode: z.string(),
  idToken: z.string(),
  nonce: z.string(),
});

const authRegisterVerifyRequestScheme = z.object({
  code: z.string(),
  email: z.email().optional(),
  phoneNumber: z.string().optional(),
  sessionInfo: z.string(),
});

const authLoginRequestScheme = z.object({
  email: z.email().optional(),
  password: z.string(),
  phoneNumber: z.string().optional(),
});

const authLoginResponseScheme = z.object({
  requires2FA: z.boolean(),
  uid: z.string(),
});

const authVerifyRequestScheme = z.object({
  code: z.string(),
  uid: z.string(),
});
const authRegisterCompleteRequestScheme = z.object({
  password: z.string(),
  registrationToken: z.string(),
});
const authRegisterInitRequestScheme = z.object({
  email: z.email().optional(),
  fullName: z.string(),
  phoneNumber: z.string().optional(),
});
const authRegisterVerifyResponseScheme = z.object({
  registrationToken: z.string(),
});
const authResendCodeRequestScheme = z.object({
  email: z.email().optional(),
  phoneNumber: z.string().optional(),
});

const authGoogleLoginRequestScheme = z.object({
  idToken: z.string(),
});

const authAnonymousLoginRequestScheme = z.object({
  idToken: z.string(),
});
const authPasswordForgotRequestScheme = z.object({
  email: z.email().optional(),
  phoneNumber: z.email().optional(),
});
const authPasswordResetRequestScheme = z.object({
  newPassword: z.string(),
  resetToken: z.string(),
});

const authPasswordVerifyCodeResponseScheme = z.object({
  resetToken: z.string(),
});

const authPasswordVerifyCodeRequestScheme = z.object({
  code: z.string(),
  email: z.email().optional(),
  phoneNumber: z.email().optional(),
  sessionInfo: z.string().optional(),
});

const userResponseScheme = z.object({
  authProvider: z.string(),
  created_at: z.string(),
  deletedAt: z.date().nullable(),
  email: z.email().nullable(),
  emailVerified: z.boolean(),
  firebaseUid: z.string(),
  id: z.number(),
  lastLoginAt: z.string().nullable(),
  metadata: z.object({}),
  name: z.string().nullable(),
  phoneNumber: z.string().nullable(),
  phoneVerified: z.boolean(),
  quizFinished: z.boolean().nullable(),
  updated_at: z.string().nullable(),
});

const authRegisterVerifyCodeResponseScheme = z.object({
  success: z.boolean(),
  tokens: z.object({
    accessToken: z.jwt(),
    refreshToken: z.jwt(),
  }),
  user: userResponseScheme,
});
const authMeResponseScheme = z.object({
  success: z.boolean(),
  user: userResponseScheme,
});

const authPhoneSendCodeResponseScheme = z.object({
  sessionInfo: z.string(),
  success: z.boolean(),
});

const authRefreshTokenScheme = z.object({
  refreshToken: z.string(),
});
const authRefreshTokenSchemeResponse = z.object({
  accessToken: z.jwt(),
  success: z.boolean(),
});

export {
  authAnonymousLoginRequestScheme,
  authAppleLoginRequestScheme,
  authGoogleLoginRequestScheme,
  authLoginRequestScheme,
  authLoginResponseScheme,
  authMeResponseScheme,
  authPasswordForgotRequestScheme,
  authPasswordResetRequestScheme,
  authPasswordVerifyCodeRequestScheme,
  authPasswordVerifyCodeResponseScheme,
  authPhoneSendCodeResponseScheme,
  authRefreshTokenScheme,
  authRefreshTokenSchemeResponse,
  authRegisterCompleteRequestScheme,
  authRegisterInitRequestScheme,
  authRegisterVerifyCodeResponseScheme,
  authRegisterVerifyRequestScheme,
  authRegisterVerifyResponseScheme,
  authResendCodeRequestScheme,
  authVerifyRequestScheme,
  refreshRequestScheme,
  refreshResponseScheme,
  signInRequestScheme,
  signInResponseScheme,
  userResponseScheme,
};
