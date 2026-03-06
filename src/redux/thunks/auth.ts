import {getAuth, signInAnonymously} from '@react-native-firebase/auth';
import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {
  AuthAnonymousLoginRequest,
  AuthAppleLoginRequest,
  AuthGoogleLoginRequest,
  AuthLoginRequest,
  AuthPasswordForgotRequest,
  AuthPasswordResetRequest,
  AuthPasswordVerifyCodeRequest,
  AuthRefreshTokenRequest,
  AuthRegisterCompleteRequest,
  AuthRegisterInitRequest,
  AuthRegisterVerifyRequest,
  AuthResendCodeRequest,
  AuthVerifyRequest,
  User,
} from 'api/types';
import store from 'appRedux/index.ts';
import storage, {AUTH_SETTINGS} from 'appRedux/storage';
import {
  authMeResponseScheme,
  authPasswordVerifyCodeResponseScheme,
  authRefreshTokenSchemeResponse,
  authRegisterVerifyCodeResponseScheme,
  authRegisterVerifyResponseScheme,
} from 'scheme/auth.ts';
import {handleBaseError} from 'utils/handler';
import {thunkLog} from 'utils/logging';
import {reset} from './index';

const authRegisterInitRequest = createAsyncThunk(
  'auth/authRegisterInitRequest',
  async (data: AuthRegisterInitRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authRegisterInit(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authRegisterVerifyRequest = createAsyncThunk(
  'auth/authRegisterVerifyRequest',
  async (data: AuthRegisterVerifyRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authRegisterVerify(data);

      return authRegisterVerifyResponseScheme.parse(response.data);
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authRegisterCompleteRequest = createAsyncThunk(
  'auth/authRegisterCompleteRequest',
  async (data: AuthRegisterCompleteRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authRegisterComplete(data);
      const result = authRegisterVerifyCodeResponseScheme.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, result.tokens.accessToken);
      storage.set(AUTH_SETTINGS.REFRESH_TOKEN, result.tokens.refreshToken);
      return result;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authResendCodeRequest = createAsyncThunk(
  'auth/authResendCodeRequest',
  async (data: AuthResendCodeRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authResendCode(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authLoginRequest = createAsyncThunk(
  'auth/authLoginRequest',
  async (data: AuthLoginRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authLogin(data);

      return response.data;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authVerifyRequest = createAsyncThunk(
  'auth/authVerifyRequest',
  async (data: AuthVerifyRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authVerify(data);

      const result = authRegisterVerifyCodeResponseScheme.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, result.tokens.accessToken);
      storage.set(AUTH_SETTINGS.REFRESH_TOKEN, result.tokens.refreshToken);
      return result;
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

      return authPasswordVerifyCodeResponseScheme.parse(response.data);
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

const authMeRequest = createAsyncThunk(
  'auth/authMeRequest',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authMe();
      console.log('AUTHME', response.data);
      return authMeResponseScheme.parse(response.data);
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authMePatchRequest = createAsyncThunk(
  'auth/authMePatch',
  async (data: Partial<User>, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authMePatch(data);

      return authMeResponseScheme.parse(response.data);
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);
const authMeRequestInitial = createAsyncThunk(
  'auth/authMeRequestInitial',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authMe();
      return authMeResponseScheme.parse(response.data);
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authChangePasswordRequest = createAsyncThunk(
  'auth/authChangePassword',
  async (
    data: {
      oldPassword: string;
      newPassword: string;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Auth.authChangePassword(data);
      storage.remove(AUTH_SETTINGS.ACCESS_TOKEN);
      storage.remove(AUTH_SETTINGS.REFRESH_TOKEN);
      await store.dispatch(reset());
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

      const result = authRegisterVerifyCodeResponseScheme.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, result.tokens.accessToken);
      storage.set(AUTH_SETTINGS.REFRESH_TOKEN, result.tokens.refreshToken);
      return result;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authAnonymousLoginRequest = createAsyncThunk(
  'auth/anonymousLoginRequest',
  async (_, {rejectWithValue}) => {
    try {
      const firebaseResult = await signInAnonymously(getAuth());
      const idToken = await firebaseResult.user.getIdToken();
      const data: AuthAnonymousLoginRequest = {idToken};
      const response = await API.Auth.authAnonymousLogin(data);

      const result = authRegisterVerifyCodeResponseScheme.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, result.tokens.accessToken);
      storage.set(AUTH_SETTINGS.REFRESH_TOKEN, result.tokens.refreshToken);

      return result;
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
      const result = authRegisterVerifyCodeResponseScheme.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, result.tokens.accessToken);
      storage.set(AUTH_SETTINGS.REFRESH_TOKEN, result.tokens.refreshToken);
      return result;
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
      const result = authRefreshTokenSchemeResponse.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, result.accessToken);
      // storage.set(AUTH_SETTINGS.REFRESH_TOKEN, result.accessToken);

      return result;
    } catch (error) {
      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

const authLogoutRequest = createAsyncThunk(
  'auth/authLogoutRequest',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Auth.authLogout();
      storage.remove(AUTH_SETTINGS.ACCESS_TOKEN);
      storage.remove(AUTH_SETTINGS.REFRESH_TOKEN);
      await store.dispatch(reset());

      return response.data;
    } catch (error) {
      // const appError = handleBaseError(error, false);
      // return rejectWithValue(appError);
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
  authAnonymousLoginRequest,
  authAppleLoginRequest,
  authChangePasswordRequest,
  authGoogleLoginRequest,
  authLoginRequest,
  authLogoutRequest,
  authMePatchRequest,
  authMeRequest,
  authMeRequestInitial,
  authPasswordForgotRequest,
  authPasswordResetRequest,
  authPasswordVerifyCodeRequest,
  authRefreshTokenRequest,
  authRegisterCompleteRequest,
  authRegisterInitRequest,
  authRegisterVerifyRequest,
  authResendCodeRequest,
  authVerifyRequest,
  logout,
};
