import { notFound } from 'next/navigation';
import { locale as getLocaleParam } from 'next/root-params';

import { isLocale } from '../config';
import { createI18n } from '../create-i18n';
import { getLocaleResources } from '../resources';

import type { TFunction } from 'i18next';

import type { TLocale, TNamespace } from '../config';

export { getLocaleResources } from '../resources';

/** Reads the `[locale]` root param. Server Components only (not Route Handlers / Server Actions). */
export const getLocale = async (): Promise<TLocale> => {
  const value = await getLocaleParam();
  if (!value || !isLocale(value)) notFound();
  return value;
};

export const getTranslation = async (
  ns: TNamespace = 'common',
): Promise<{ t: TFunction; locale: TLocale }> => {
  const locale = await getLocale();
  const i18n = createI18n(locale, getLocaleResources(locale));
  return { t: i18n.getFixedT(locale, ns), locale };
};
