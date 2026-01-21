import 'intl-pluralrules';
import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import * as RNLocalize from 'react-native-localize';

import {en, ru} from './locales/';

let lang = 'ru';
const locales = RNLocalize.getLocales();
if (Array.isArray(locales)) {
  lang = locales[0].languageCode;
}

export const resources = {
  en,
  ru,
};

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  debug: __DEV__,
  defaultNS: 'main',
  fallbackLng: 'ru',
  lng: lang,
  ns: Object.keys(ru),
  resources: resources,
});

export default i18n;
