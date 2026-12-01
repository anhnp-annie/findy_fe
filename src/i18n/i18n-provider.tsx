'use client';

import { useMemo } from 'react';

import { I18nextProvider } from 'react-i18next';

import { createI18n } from './create-i18n';

import type { ReactNode } from 'react';

import type { TLocale, TLocaleResources } from './config';

interface II18nProviderProps {
  locale: TLocale;
  resources: TLocaleResources;
  children: ReactNode;
}

export const I18nProvider = ({ locale, resources, children }: II18nProviderProps) => {
  const i18n = useMemo(() => createI18n(locale, resources), [locale, resources]);
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
};
