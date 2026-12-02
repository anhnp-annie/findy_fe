'use client';

import { useState } from 'react';

import { I18nextProvider } from 'react-i18next';

import { createI18n } from './create-i18n';

import type { ReactNode } from 'react';

import type { TLocale, TLocaleResources } from './config';

interface II18nProviderProps {
  locale: TLocale;
  resources: TLocaleResources;
  children: ReactNode;
}

/**
 * One i18n instance for the whole session, created from the server-detected locale.
 * Later switches happen on this instance (useLocale), so a server refresh doesn't reset it.
 */
export const I18nProvider = ({ locale, resources, children }: II18nProviderProps) => {
  const [i18n] = useState(() => createI18n(locale, resources));
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
};
