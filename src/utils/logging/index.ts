// import * as Sentry from '@sentry/react-native';
import {logger} from 'react-native-logs';
import {customConsoleTransport} from './customConsoleTransport';
type LoggerExtensions = 'API' | 'HANDLER' | 'THUNK' | 'SCREEN';

const enabledExtensions: Array<LoggerExtensions> = [
  'API',
  'HANDLER',
  'THUNK',
  'SCREEN',
];
//Расскоментировать для Sentry
const log = logger.createLogger({
  enabledExtensions,
  severity: 'debug',
  transport: [customConsoleTransport /*, sentryTransport*/],
  transportOptions: {
    // SENTRY: Sentry,
    colors: {
      error: 'redBright',
      info: 'blueBright',
      warn: 'yellowBright',
    },
    // errorLevels: ['error'],
    extensionColors: {
      API: 'cyanBright',
      HANDLER: 'redBright',
      SCREEN: 'greenBright',
      THUNK: 'yellowBright',
    },
  },
});

const apiLog = log.extend('API');
const handlerLog = log.extend('HANDLER');
const screenLog = log.extend('SCREEN');
const thunkLog = log.extend('THUNK');

export {apiLog, handlerLog, log, screenLog, thunkLog};
