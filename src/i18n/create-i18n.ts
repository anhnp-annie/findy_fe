import { createInstance } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import resourcesToBackend from 'i18next-resources-to-backend';
import { initReactI18next } from 'react-i18next';

import { LIST_NS_I18N, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_MINUTES, LOCALES } from './config';

import type { i18n as II18n } from 'i18next';

import type { TLocale, TLocaleResources } from './config';

/**
 * Synchronously initialised i18next instance — safe for both server and client render.
 * The server-detected locale ships bundled; other locales are code-split and loaded by
 * i18next itself on changeLanguage. The detector only persists the choice in a cookie.
 */
export const createI18n = (locale: TLocale, resources: TLocaleResources): II18n => {
  const instance = createInstance();
  instance
    .use(initReactI18next)
    .use(LanguageDetector)
    .use(
      resourcesToBackend(
        (language: string, namespace: string) => import(`./locales/${language}/${namespace}.json`),
      ),
    )
    .init({
      lng: locale,
      fallbackLng: false,
      supportedLngs: [...LOCALES],
      ns: [...LIST_NS_I18N],
      defaultNS: 'common',
      resources: { [locale]: resources },
      partialBundledLanguages: true,
      detection: {
        order: ['cookie'],
        caches: ['cookie'],
        lookupCookie: LOCALE_COOKIE,
        cookieMinutes: LOCALE_COOKIE_MAX_AGE_MINUTES,
        cookieOptions: { path: '/', sameSite: 'lax' },
      },
      interpolation: { escapeValue: false },
      initAsync: false,
    });
  return instance;
};
