import {getToastContext} from 'context';

const errorToast = (message: string) => {
  getToastContext().showToast(message, 'error');
};

const successToast = (message: string) => {
  getToastContext().showToast(message, 'success');
};

const messageFromUnknownData = (data: unknown): string | undefined => {
  if (
    data &&
    typeof data === 'object' &&
    'message' in data &&
    typeof (data as {message: unknown}).message === 'string'
  ) {
    const m = (data as {message: string}).message.trim();
    return m.length > 0 ? m : undefined;
  }

  return undefined;
};

/** Message from `rejectWithValue` / `.unwrap()` (plain payload, AppError, or ServerError). */
const getThunkRejectionMessage = (error: unknown): string | undefined => {
  const fromTop = messageFromUnknownData(error);
  if (fromTop) {
    return fromTop;
  }

  if (error && typeof error === 'object' && 'axiosError' in error) {
    const ax = (error as {axiosError?: {response?: {data?: unknown}}})
      .axiosError;
    const fromAxios = messageFromUnknownData(ax?.response?.data);
    if (fromAxios) {
      return fromAxios;
    }
  }

  return undefined;
};

export {errorToast, getThunkRejectionMessage, successToast};
