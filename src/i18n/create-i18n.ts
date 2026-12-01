import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LOCALE, LIST_NS_I18N } from './config';

import type { i18n as II18n } from 'i18next';

import type { TLocale, TLocaleResources } from './config';

/** Synchronously initialised i18next instance — safe for both server and client render. */
export const createI18n = (locale: TLocale, resources: TLocaleResources): II18n => {
  const instance = createInstance();
  instance.use(initReactI18next).init({
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    ns: [...LIST_NS_I18N],
    defaultNS: 'common',
    resources: { [locale]: resources },
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  return instance;
};
