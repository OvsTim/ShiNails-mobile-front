import storage, {APP_SETTINGS} from 'appRedux/storage';
import {colors} from 'assets';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import 'dayjs/locale/ar';
import calendar from 'dayjs/plugin/calendar';
import duration from 'dayjs/plugin/duration';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import {UnistylesRuntime} from 'react-native-unistyles';
import NativeRNConfig from '../../specs/NativeRNConfig';

dayjs.extend(duration);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(calendar);
dayjs.locale('en');

const env = NativeRNConfig.getENV();

const getUrl = () => {
  switch (env) {
    case 'dev':
      return 'http://45.135.234.73:3001/';
    case 'stg':
      return 'stg';
    case 'prod':
      return 'prod';
  }
};

const initTheme = () => {
  const isDark = storage.getString(APP_SETTINGS.theme) === 'dark';

  // UnistylesRuntime.setRootViewBackgroundColor(
  //   isDark ? colors.background.primary : colors.background.primary,
  // );
};

const updateTheme = (theme: 'light' | 'dark') => {
  const isDark = theme === 'dark';

  // UnistylesRuntime.setTheme(isDark ? 'dark' : 'light');

  // setImmediate(() => {
  //   UnistylesRuntime.setRootViewBackgroundColor(
      // isDark ? colors.background.primary : colors.background.primary,
    // );
  // });
};

const base_url = getUrl();

initTheme();

export {base_url, env, updateTheme};
