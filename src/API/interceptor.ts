import {unwrapResult} from '@reduxjs/toolkit';
import {ErrorResponse} from 'api/types';
import store from 'appRedux';
import storage, {AUTH_SETTINGS} from 'appRedux/storage';
import {authRefreshTokenRequest} from 'appRedux/thunks/auth';
import {reset} from 'appRedux/thunks/reset';
import {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import i18next from 'i18next';
import {apiLog} from 'utils/logging';

let isTokenRefreshing = false;
let apiInstance: AxiosInstance;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: AxiosError) => void;
}> = [];

/**
 * Обрабатывает очередь запросов, которые ожидали обновления токена.
 * @param error Ошибка, если обновление токена не удалось.
 * @param token Новый токен, если обновление прошло успешно.
 */
const processQueue = (
  error: AxiosError | null,
  token: string | null = null,
) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });

  // Очищаем очередь после обработки
  failedQueue = [];
};

/**
 * Добавляет токен авторизации в заголовки запроса.
 */
const addAuthorizationHeader = (config: InternalAxiosRequestConfig) => {
  if (!config.isUnauthorized && !config.isRefresh) {
    const token = storage.getString(AUTH_SETTINGS.ACCESS_TOKEN);
    console.log('token', token);
    config.headers.Authorization = `Bearer ${token}`;
  }
};

/**
 * Обрабатывает ошибку 401 (Unauthorized) и пытается обновить токен.
 */
const handleUnauthorizedError = async (error: AxiosError) => {
  const originalRequest = error.config!;

  if (isTokenRefreshing) {
    // Если токен уже обновляется, добавляем запрос в очередь
    return new Promise((resolve, reject) => {
      failedQueue.push({reject, resolve});
    })
      .then(token => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return apiInstance(originalRequest);
      })
      .catch(Promise.reject);
  }

  isTokenRefreshing = true;
  const refreshToken = storage.getString(AUTH_SETTINGS.REFRESH_TOKEN)!;

  if (!refreshToken) {
    isTokenRefreshing = false;
    processQueue(error);
    return Promise.reject(error);
  }

  try {
    apiLog.info('Starting token refresh...');
    // Получаем новый токен и обновляем его в хранилище
    const tokens = await store
      .dispatch(authRefreshTokenRequest({refreshToken}))
      .then(unwrapResult);
    // Обновляем заголовок авторизации для оригинального запроса
    originalRequest.headers.Authorization = `Bearer ${tokens?.accessToken}`;

    // Обрабатываем очередь запросов с новым токеном
    processQueue(null, tokens?.accessToken);

    apiLog.info('Token refresh successful');
    return apiInstance(originalRequest);
  } catch (e) {
    apiLog.warn('Token refresh failed');
    processQueue(error);
    store.dispatch(reset());
    return Promise.reject(error);
  } finally {
    isTokenRefreshing = false;
  }
};

const setupInterceptors = (instance: AxiosInstance) => {
  apiInstance = instance;
  // Interceptor для обработки запросов
  apiInstance.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      let lang = i18next.language;
      //Расскоментировать
      addAuthorizationHeader(config);
      config.headers.Accept = 'application/json';
      config.headers['Content-Type'] =
        config.headers?.['Content-Type'] || 'application/json';
      config.headers['Accept-Language'] = lang;
      apiLog.info(
        `${config?.method ?? ''} ${config?.url ?? ''}${
          config?.params
            ? `\nParams:\n ${JSON.stringify(config?.params, null, 2)}`
            : ''
        }${
          config?.data
            ? `\nBody:\n ${JSON.stringify(config?.data, null, 2)}`
            : ''
        }`,
      );
      return config;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    },
  );

  // Interceptor для обработки ответов
  apiInstance.interceptors.response.use(
    (response: AxiosResponse) => {
      const url = response.config?.url ?? '';
      if (url.includes('quiz/position') || url.includes('quiz/answer')) {
        const method = (response.config?.method ?? 'get').toUpperCase();
        apiLog.info(
          `[quiz] HTTP ${method} ${url} ← ${String(
            response.status,
          )} ${JSON.stringify(response.data)}`,
        );
      }

      return response;
    },
    async (error: AxiosError<ErrorResponse>) => {
      const errorCode = error.response?.status;

      const data = error?.response?.data as {message?: unknown} | undefined;
      const serverMessage =
        typeof data?.message === 'string' && data.message.trim().length > 0
          ? data.message.trim()
          : undefined;
      apiLog.warn(
        `Request failed ${error?.config?.method ?? ''} ${
          error?.config?.url ?? ''
        }\nstatus:${error?.response?.status}\ncode:${error?.code}${
          error?.response?.data?.errorCode
            ? `\nserver exeption:${error?.response?.data?.errorCode}`
            : ''
        }${serverMessage ? `\nmessage:${serverMessage}` : ''}`,
      );
      apiLog.warn('response error data', error.response?.data);
      if (
        errorCode === 401 &&
        !(
          error?.config?.isUnauthorized ||
          error?.config?.isRefresh ||
          error?.config?.isLogout
        )
      ) {
        return handleUnauthorizedError(error);
      }

      return Promise.reject(error);
    },
  );
};

export default setupInterceptors;
