import {ErrorResponse} from 'api/types';
import {AxiosError} from 'axios';
import i18n from 'utils/i18n';
import {handlerLog} from 'utils/logging';
import {ZodError} from 'zod';
import {
  fromError,
  ValidationError as ZodValidationError,
} from 'zod-validation-error';
import {errorToast} from './toasts';

class AppError extends Error {
  name: string;

  constructor(name: string, message: string) {
    const trueProto = new.target.prototype;
    super(message);
    this.name = name;
    Object.setPrototypeOf(this, trueProto);
  }
}

class AbortError extends AppError {}
class NetworkError extends AppError {}
class ServerError extends AppError {
  axiosError: AxiosError;
  // serverError?: ServerErrors;

  constructor(
    name: string,
    message: string,
    axiosError: AxiosError,
    // serverError?: ServerErrors,
  ) {
    super(name, message);
    this.axiosError = axiosError;
    // this.serverError = serverError;
  }
}
class ValidationError extends AppError {
  validationError: ZodValidationError;
  constructor(
    name: string,
    message: string,
    validationError: ZodValidationError,
  ) {
    super(name, message);
    this.validationError = validationError;
  }
}

/**
 * Проверяет является ли ошибка намеренной отменой запроса
 */
const isAbort = (er: Error | AxiosError) => {
  return (
    //signal
    er?.name === 'AbortError' ||
    er?.message === 'Aborted' ||
    er?.name === 'ConditionError' ||
    //axios
    (er as AxiosError)?.code === AxiosError.ERR_CANCELED
  );
};

/**
 * Отправляет ошибку в Sentry с контекстом
 */
// const sendToSentry = (
//   error: AppError,
//   originalError: unknown,
//   handled: boolean,
// ) => {
//   // Отправляем только серверные ошибки >= 500
//   const shouldSend = error.responseCode && error.responseCode >= 500;
//
//   if (!shouldSend) return;
//
//   Sentry.withScope(scope => {
//     scope.setTag('handled', handled);
//     scope.setTag('errorHandler', true);
//     scope.setLevel(handled ? 'warning' : 'error');
//
//     if (error.responseCode) {
//       scope.setTag('httpStatus', error.responseCode);
//     }
//
//     if (error.axiosError) {
//       scope.setTag('errorType', 'axios');
//       scope.setContext('request', {
//         data: error.axiosError.config?.data,
//         method: error.axiosError.config?.method,
//         status: error.axiosError.response?.status,
//         url: error.axiosError.config?.url,
//       });
//
//       if (error.axiosError.response?.data) {
//         scope.setContext('response', {
//           data: error.axiosError.response.data,
//         });
//       }
//     }
//
//     scope.setContext('errorDetails', {
//       message: error.message,
//       name: error.name,
//       originalError: originalError?.toString(),
//     });
//
//     Sentry.captureException(error);
//   });
// };

/**
 * Обрабатывает ошибки, связанные с Axios.
 */
const handleAxiosError = (
  er: AxiosError<ErrorResponse>,
  canShow?: boolean,
): AppError => {
  const status = er.response?.status ?? er.status;

  if (er.message === 'Network Error' || !status) {
    canShow && errorToast('Network Error');
    return new NetworkError('Network Error', 'Network Error');
  }

  if (status === 413) {
    const tooLargeMessage = i18n.t('common.photoPayloadTooLarge');
    canShow && errorToast(tooLargeMessage);
    return new ServerError('Server Error', tooLargeMessage, er);
  }

  const responseData = er?.response?.data as
    | {
        message?: string;
        data?: {
          fields?: Record<string, string>;
        };
      }
    | undefined;
  const fieldErrors = responseData?.data?.fields;
  const firstFieldError = fieldErrors
    ? Object.values(fieldErrors).find(Boolean)
    : undefined;
  let message = firstFieldError ?? responseData?.message ?? 'Server Error';

  // const serverError = er?.response?.data?.errorCode as ServerErrors | undefined;
  //
  // if (serverError && Object.values(ServerErrors)?.includes(serverError)) {
  //   message = i18n.t(`serverErrors:${serverError}`);
  // }

  if (status !== 401 || er?.config?.isRefresh) {
    canShow && errorToast(message);
  }

  return new ServerError(
    'Server Error',
    message,
    er,
    // serverError
  );
};

/**
 * Обрабатывает ошибки валидации.
 */
const handleValidationError = (
  error: ZodError,
  canShow?: boolean,
): AppError => {
  const validationError: ZodValidationError = fromError(error);
  handlerLog.warn('Validation Error:', validationError.toString());

  canShow && errorToast('Validation Error');
  return new ValidationError(
    'Validation Error',
    'Validation Error',
    validationError,
  );
};

const handleAbortError = (er: Error): AppError => {
  return new AbortError('abort_error', er?.message);
};

/**
 * Обрабатывает стандартные ошибки (Error).
 */
const handleGenericError = (er: Error, canShow?: boolean): AppError => {
  // Исключаем ошибку "No internet connection" из обработки
  if (er.message === 'No internet connection') {
    return new NetworkError('Network Error', er.message);
  }

  // Показываем тост для остальных ошибок
  canShow && errorToast(er.message);
  return new AppError('Network Error', er.message);
};

export {
  AbortError,
  AppError,
  handleBaseError,
  NetworkError,
  ServerError,
  ValidationError,
};

/**
 * Основная функция для обработки ошибок.
 */
const handleBaseError = (er: unknown, handled?: boolean): AppError => {
  handlerLog.warn('Error occurred:', er);
  const canShow = handled ?? true;

  let appError: AppError;

  if (er instanceof Error && isAbort(er)) {
    appError = handleAbortError(er);
  } else if (er instanceof ZodError) {
    appError = handleValidationError(er, canShow);
  } else if (er instanceof AxiosError) {
    appError = handleAxiosError(er, canShow);
  } else if (er instanceof Error) {
    appError = handleGenericError(er, canShow);
  } else {
    appError = new AppError(
      'Unexpected error occurred',
      'Unexpected error occurred',
    );
  }

  // Отправляем в Sentry только серверные ошибки >= 500
  // sendToSentry(appError, er, canShow);

  return appError;
};
