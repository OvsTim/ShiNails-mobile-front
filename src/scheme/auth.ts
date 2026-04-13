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
  name: z.string().min(1).optional(),
  nonce: z.string(),
});

const authRegisterVerifyRequestScheme = z.object({
  code: z.string().length(8),
  email: z.email().optional(),
  phoneNumber: z.string().optional(),
});

const authLoginRequestScheme = z.object({
  email: z.email(),
});

const authLoginResponseScheme = z.object({success: z.boolean()}).passthrough();

const authVerifyRequestScheme = z.object({
  code: z.string().length(8),
  email: z.email(),
});
const authRegisterCompleteRequestScheme = z.object({
  potentialToken: z.string(),
  password: z.string().min(8),
});
const authRegisterInitRequestScheme = z.object({
  email: z.email().optional(),
  fullName: z.string(),
  phoneNumber: z.string().optional(),
});
const authRegisterVerifyResponseScheme = z.object({
  data: z.object({
    email: z.email(),
    potentialToken: z.string(),
  }),
  success: z.boolean(),
});
const authResendCodeRequestScheme = z.object({
  email: z.email().optional(),
  phoneNumber: z.string().optional(),
});

const authGoogleLoginRequestScheme = z.object({
  idToken: z.string(),
  name: z.string().min(1).optional(),
});

const authAnonymousLoginRequestScheme = z.object({
  idToken: z.string(),
});
const authPasswordForgotRequestScheme = z.object({
  email: z.email().optional(),
  phoneNumber: z.string().optional(),
});
const authPasswordResetRequestScheme = z.object({
  firebaseUid: z.string(),
  newPassword: z.string(),
});

const authPasswordVerifyCodeResponseScheme = z
  .object({
    data: z.object({
      email: z.email(),
      firebaseUid: z.string(),
    }),
    success: z.boolean(),
  })
  .transform(payload => ({
    email: payload.data.email,
    firebaseUid: payload.data.firebaseUid,
    success: payload.success,
  }));

const authPasswordVerifyCodeRequestScheme = z.object({
  code: z.string().length(8),
  email: z.email().optional(),
  phoneNumber: z.string().optional(),
});

const userResponseScheme = z.object({
  // OpenAPI Auth payload contains compact user model (id, email, name, firebase_uid).
  // Keep profile-related fields optional/defaulted for app compatibility.
  id: z.number(),
  email: z.email().nullable().optional(),
  name: z.string().nullable().optional(),
  firebase_uid: z.string().optional(),
  authProvider: z.string().optional().default('email'),
  language: z.string().nullable().optional(),
  notifyOrders: z.boolean().optional().default(false),
  notifyPromos: z.boolean().optional().default(false),
  notifyReminders: z.boolean().optional().default(false),
  phoneNumber: z.string().nullable().optional().default(null),
  quizFinished: z.boolean().nullable().optional().default(null),
});

const authRegisterVerifyCodeResponseScheme = z
  .object({
    data: z
      .object({
        accessToken: z.string(),
        refreshToken: z.string(),
        user: userResponseScheme,
      })
      .optional(),
    success: z.boolean(),
    tokens: z
      .object({
        accessToken: z.string(),
        refreshToken: z.string(),
      })
      .optional(),
    user: userResponseScheme.optional(),
  })
  .transform(payload => {
    if (payload.tokens && payload.user) {
      return payload;
    }

    if (!payload.data) {
      throw new Error('AUTH_PAYLOAD_MISSING_DATA');
    }

    return {
      success: payload.success,
      tokens: {
        accessToken: payload.data.accessToken,
        refreshToken: payload.data.refreshToken,
      },
      user: payload.data.user,
    };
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
