import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {RefreshRequest, SignInRequest} from 'api/types';
import storage, {AUTH_SETTINGS} from 'appRedux/storage';
import {refreshResponseScheme, signInResponseScheme} from 'scheme/auth';
import {handleBaseError} from 'utils/handler';
import {thunkLog} from 'utils/logging';
import {reset} from './index';

/**
 * Вход в приложение с выбранным аккаунтом.
 * @param data - данные для авторизации пользователя
 */
const signIn = createAsyncThunk(
  'auth/signIn',
  async (data: SignInRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.signIn(data);
      const tokens = signInResponseScheme.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, tokens?.access_token);
      storage.set(AUTH_SETTINGS.REFRESH_TOKEN, tokens?.refresh_token);
      // await dispatch(getProfile()).then(unwrapResult);
      //Здесь можно выполнить дополнительные запросы, подготовив данные
      //которые нужны сразу
      return tokens;
    } catch (error) {
      // Нужно обработать падение дополнительных запросов
      // if (error instanceof AppError) {
      //   //Упал запрос на профиль, очищаем токены
      //   storage.remove(AUTH_SETTINGS.ACCESS_TOKEN);
      //   storage.remove(AUTH_SETTINGS.REFRESH_TOKEN);
      //   //Не создаем повторно AppError, если это уже она
      //   return rejectWithValue(error);
      // }

      const appError = handleBaseError(error, false);
      return rejectWithValue(appError);
    }
  },
);

/**
 * Обновление токенов доступа.
 * @param data - параметры для обновления токенов
 */
const refresh = createAsyncThunk(
  'auth/refresh',
  async (data: RefreshRequest, {rejectWithValue}) => {
    try {
      const response = await API.Auth.refresh(data);
      const tokens = refreshResponseScheme.parse(response.data);
      storage.set(AUTH_SETTINGS.ACCESS_TOKEN, tokens?.access_token);
      storage.set(AUTH_SETTINGS.REFRESH_TOKEN, tokens?.refresh_token);
      return tokens;
    } catch (error) {
      const appError = handleBaseError(error, true);
      return rejectWithValue(appError);
    }
  },
);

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

export {logout, refresh, signIn};
