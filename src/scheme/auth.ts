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
});

const authEmailLoginRequestScheme = z.object({
  email: z.email(),
  password: z.string(),
});
const authEmailRegisterRequestScheme = z.object({
  email: z.email(),
  password: z.string(),
});
const authEmailResend2faCodeRequestScheme = z.object({
  uid: z.string(),
});
const authEmailVerify2faRequestScheme = z.object({
  code: z.string(),
  uid: z.string(),
});
const authGoogleLoginRequestScheme = z.object({
  idToken: z.string(),
});
const authPasswordForgotRequestScheme = z.object({
  email: z.email(),
});
const authPasswordResetRequestScheme = z.object({
  newPassword: z.string(),
  resetToken: z.string(),
});
const authPasswordVerifyCodeRequestScheme = z.object({
  code: z.string(),
  email: z.email(),
});
const authPhoneSendCodeRequestScheme = z.object({
  phoneNumber: z.string(),
});
const authPhoneVerifyCodeRequestScheme = z.object({
  code: z.string(),
  sessionInfo: z.string(),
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
  updated_at: z.string().nullable(),
});

const authPhoneVerifyCodeResponseScheme = z.object({
  success: z.boolean(),
  tokens: z.object({
    accessToken: z.jwt(),
    refreshToken: z.jwt(),
  }),
  user: userResponseScheme,
});

const authPhoneSendCodeResponseScheme = z.object({
  sessionInfo: z.string(),
  success: z.boolean(),
});

const authRefreshTokenScheme = z.object({
  refreshToken: z.string(),
});

export {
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
  refreshRequestScheme,
  refreshResponseScheme,
  signInRequestScheme,
  signInResponseScheme,
  userResponseScheme,
};
