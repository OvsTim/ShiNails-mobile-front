import storage, {APP_SETTINGS} from 'appRedux/storage';
import dayjs from 'dayjs';
import 'dayjs/locale/en';
import 'dayjs/locale/ar';
import calendar from 'dayjs/plugin/calendar';
import duration from 'dayjs/plugin/duration';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import NativeRNConfig from '../../specs/NativeRNConfig';

dayjs.extend(duration);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(calendar);
dayjs.locale('en');

const env = NativeRNConfig.getENV();
const DEV_BACKEND_URL = 'http://45.135.234.73:3010/';

const getUrl = () => {
  switch (env) {
    case 'dev':
      return DEV_BACKEND_URL;
    case 'stg':
      return DEV_BACKEND_URL;
    case 'prod':
      return 'https://api.shinailconcierge.com/';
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
const isDevApiRefactorEnabled = env === 'dev';

initTheme();

export {base_url, env, isDevApiRefactorEnabled, updateTheme};
