import {APP_SETTINGS} from 'appRedux/storage/constants.ts';
import {createMMKV} from 'react-native-mmkv';
import {Storage} from 'redux-persist';

const storage = createMMKV();

const reduxStorage: Storage = {
  getItem: key => {
    const value = storage.getString(key);
    return Promise.resolve(value);
  },
  removeItem: key => {
    storage.remove(key);
    return Promise.resolve();
  },
  setItem: (key, value) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
};

const initStorage = () => {
  const isInit = storage.getBoolean(APP_SETTINGS.isInit);

  if (!isInit) {
    storage.set(APP_SETTINGS.isInit, true);
  }
};

export default storage;
export * from './constants';
export {initStorage, reduxStorage, storage};
