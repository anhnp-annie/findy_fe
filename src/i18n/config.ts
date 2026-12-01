export const LOCALES = ['vi', 'en'] as const;
export type TLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: TLocale = 'vi';

/** Namespaces preloaded for every page. Each namespace = one JSON file per locale. */
export const LIST_NS_I18N = ['common', 'product'] as const;
export type TNamespace = (typeof LIST_NS_I18N)[number];

export type TLocaleResources = Record<TNamespace, Record<string, unknown>>;

export const isLocale = (value: string): value is TLocale =>
  (LOCALES as readonly string[]).includes(value);
