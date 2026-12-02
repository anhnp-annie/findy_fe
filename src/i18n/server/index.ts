import { cache } from 'react';

import { cookies, headers } from 'next/headers';

import { isLocale, LOCALE_COOKIE } from '../config';
import { createI18n } from '../create-i18n';
import { getLocaleResources } from '../resources';
import { matchAcceptLanguage } from './match-accept-language';

import type { TFunction } from 'i18next';

import type { TLocale, TNamespace } from '../config';

export { getLocaleResources } from '../resources';
export { matchAcceptLanguage } from './match-accept-language';

/**
 * Visitor locale: saved choice (cookie) → browser language (Accept-Language) → default.
 * Request-time: call inside <Suspense> (the root layout's AppShell already is).
 */
export const getLocale = cache(async (): Promise<TLocale> => {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return matchAcceptLanguage((await headers()).get('accept-language'));
});

export const getTranslation = async (
  ns: TNamespace = 'common',
): Promise<{ t: TFunction; locale: TLocale }> => {
  const locale = await getLocale();
  const i18n = createI18n(locale, getLocaleResources(locale));
  return { t: i18n.getFixedT(locale, ns), locale };
};
