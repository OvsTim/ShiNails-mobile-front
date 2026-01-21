import {getToastContext} from 'context';

const errorToast = (message: string) => {
  getToastContext().showToast(message, 'error');
};

const successToast = (message: string) => {
  getToastContext().showToast(message, 'success');
};

export {errorToast, successToast};
