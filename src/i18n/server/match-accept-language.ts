import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

import { DEFAULT_LOCALE, LOCALES } from '../config';

import type { TLocale } from '../config';

/** Best supported locale for an Accept-Language header ("vi-VN,vi;q=0.9,en;q=0.8"), else the default. */
export const matchAcceptLanguage = (header: string | null): TLocale => {
  const requested = new Negotiator({ headers: { 'accept-language': header ?? '' } })
    .languages()
    .filter((language) => language !== '*');
  try {
    return match(requested, LOCALES, DEFAULT_LOCALE) as TLocale;
  } catch {
    return DEFAULT_LOCALE;
  }
};
