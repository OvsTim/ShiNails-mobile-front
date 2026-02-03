import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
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
  AuthPhoneVerifyCodeRequest,
  AuthRefreshTokenRequest,
} from 'api/types';
import storage, {AUTH_SETTINGS} from 'appRedux/storage';
import {handleBaseError} from 'utils/handler';
import {thunkLog} from 'utils/logging';
import {reset} from './index';
import {
  authPhoneSendCodeResponseScheme,
  authPhoneVerifyCodeResponseScheme,
} from 'scheme/auth.ts';

const authEmailRegisterRequest = createAsyncThunk(
  'auth/emailRegister',
  async (data: AuthEmailRegisterRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authEmailRegister(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authEmailLoginRequest = createAsyncThunk(
  'auth/emailLogin',
  async (data: AuthEmailLoginRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authEmailLogin(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authEmailVerify2FARequest = createAsyncThunk(
  'auth/emailVerify2FA',
  async (data: AuthEmailVerify2FaRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authEmailVerify2FA(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);


const authEmailResend2FACodeRequest = createAsyncThunk(
  'auth/emailResend2FACode',
  async (data: AuthEmailResend2FaCodeRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authEmailResend2FACode(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authPasswordForgotRequest = createAsyncThunk(
  'auth/passwordForgotRequest',
  async (data: AuthPasswordForgotRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authPasswordForgot(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authPasswordVerifyCodeRequest = createAsyncThunk(
  'auth/passwordVerifyCodeRequest',
  async (data: AuthPasswordVerifyCodeRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authPasswordVerifyCode(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authPasswordResetRequest = createAsyncThunk(
  'auth/passwordResetRequest',
  async (data: AuthPasswordResetRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authPasswordReset(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authGoogleLoginRequest = createAsyncThunk(
  'auth/googleLoginRequest',
  async (data: AuthGoogleLoginRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authGoogleLogin(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authAppleLoginRequest = createAsyncThunk(
  'auth/appleLoginRequest',
  async (data: AuthAppleLoginRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authAppleLogin(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authPhoneSendCodeRequest = createAsyncThunk(
  'auth/authPhoneSendCodeRequest',
  async (data: AuthPhoneSendCodeRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authPhoneSendCode(data);

      return authPhoneSendCodeResponseScheme.parse(response.data);
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authPhoneVerifyCodeRequest = createAsyncThunk(
  'auth/phoneVerifyCodeRequest',
  async (data: AuthPhoneVerifyCodeRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authPhoneVerifyCode(data);
      const tokens = authPhoneVerifyCodeResponseScheme.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, tokens?.tokens.accessToken);
      storage.set(AUTH_SETTINGS.REFRESH_TOKEN, tokens?.tokens.refreshToken);
      return authPhoneVerifyCodeResponseScheme.parse(response.data);
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authRefreshTokenRequest = createAsyncThunk(
  'auth/refreshTokenRequest',
  async (data: AuthRefreshTokenRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authRefreshToken(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

/**
 * Вход в приложение с выбранным аккаунтом.
 * @param data - данные для авторизации пользователя
 */
// const signIn = createAsyncThunk(
//   'auth/signIn',
//   async (data: SignInRequest, {rejectWithValue}) => {
//     try {
//       const response = await API.Auth.signIn(data);
//       const tokens = signInResponseScheme.parse(response.data);
//       storage.set(AUTH_SETTINGS.ACCESS_TOKEN, tokens?.access_token);
//       storage.set(AUTH_SETTINGS.REFRESH_TOKEN, tokens?.refresh_token);
//       // await dispatch(getProfile()).then(unwrapResult);
//       //Здесь можно выполнить дополнительные запросы, подготовив данные
//       //которые нужны сразу
//       return tokens;
//     } catch (error) {
//       // Нужно обработать падение дополнительных запросов
//       // if (error instanceof AppError) {
//       //   //Упал запрос на профиль, очищаем токены
//       //   storage.remove(AUTH_SETTINGS.ACCESS_TOKEN);
//       //   storage.remove(AUTH_SETTINGS.REFRESH_TOKEN);
//       //   //Не создаем повторно AppError, если это уже она
//       //   return rejectWithValue(error);
//       // }
//
//       const appError = handleBaseError(error, false);
//       return rejectWithValue(appError);
//     }
//   },
// );

/**
 * Обновление токенов доступа.
 * @param data - параметры для обновления токенов
 */
// const refresh = createAsyncThunk(
//   'auth/refresh',
//   async (data: RefreshRequest, {rejectWithValue}) => {
//     try {
//       const response = await API.Auth.refresh(data);
//       const tokens = refreshResponseScheme.parse(response.data);
//       storage.set(AUTH_SETTINGS.ACCESS_TOKEN, tokens?.access_token);
//       storage.set(AUTH_SETTINGS.REFRESH_TOKEN, tokens?.refresh_token);
//       return tokens;
//     } catch (error) {
//       const appError = handleBaseError(error, true);
//       return rejectWithValue(appError);
//     }
//   },
// );

/**
 * Штатный выход из приложения.
 * Выполняет дополнительные шаги перед выходом (отправка запроса на сервер и т.д.),
 * после чего вызывает reset для принудительного завершения сессии.
 */
const logout = createAsyncThunk('auth/logout', async (_, {dispatch}) => {
  try {
    // Отправляем запрос на сервер для выхода
    await API.Auth.signOut();
  } catch (error) {
    // Игнорируем ошибки при выходе, так как пользователь все равно должен быть разлогинен
    thunkLog.warn('Signout request failed:', error);
  }

  // Здесь можно добавить дополнительную логику выхода,
  // например, очистка MMKV и т.д.
  await dispatch(reset());
});

export {
  authAppleLoginRequest,
  authEmailLoginRequest,
  authEmailRegisterRequest,
  authEmailResend2FACodeRequest,
  authEmailVerify2FARequest,
  authGoogleLoginRequest,
  authPasswordForgotRequest,
  authPasswordResetRequest,
  authPasswordVerifyCodeRequest,
  authPhoneSendCodeRequest,
  authPhoneVerifyCodeRequest,
  authRefreshTokenRequest,
  logout,
};
