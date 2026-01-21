import 'i18next';
import {resources} from 'utils/i18n';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'main';
    resources: (typeof resources)['ru'];
  }
}
