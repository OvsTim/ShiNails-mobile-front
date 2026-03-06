import 'intl-pluralrules';
import storage, {APP_SETTINGS} from 'appRedux/storage';
import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import * as RNLocalize from 'react-native-localize';

import {en, ar} from './locales/';
import 'dayjs/locale/en';
import 'dayjs/locale/ar';
import dayjs from 'dayjs';

const SUPPORTED_LANGS = ['en', 'ar'] as const;
let lang = 'en';
const locales = RNLocalize.getLocales();
if (Array.isArray(locales)) {
  const storedLang = storage.getString(APP_SETTINGS.lang);
  if (
    storedLang &&
    SUPPORTED_LANGS.includes(storedLang as (typeof SUPPORTED_LANGS)[number])
  ) {
    lang = storedLang;
    dayjs.locale(storedLang);
  } else {
    const deviceLang = locales[0]?.languageCode;
    lang =
      deviceLang &&
      SUPPORTED_LANGS.includes(deviceLang as (typeof SUPPORTED_LANGS)[number])
        ? deviceLang
        : 'en';
    dayjs.locale(lang);
  }
}

export const resources = {
  ar,
  en,
};

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  debug: __DEV__,
  defaultNS: 'main',
  fallbackLng: 'en',
  lng: lang,
  ns: Object.keys(en),
  resources: resources,
});

i18n.on('languageChanged', (lng: string) => {
  dayjs.locale(lng);
});

export default i18n;
