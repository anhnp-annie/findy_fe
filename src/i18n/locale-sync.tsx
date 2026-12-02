'use client';

import { useEffect } from 'react';

import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { isLocale } from './config';

/**
 * Wrapper side effects for a language change. Client Components re-render through
 * react-i18next and the language detector persists the cookie; this keeps the rest in step:
 * <html lang> → router.refresh() (Server Components re-render).
 */
export const LocaleSync = () => {
  const { i18n } = useTranslation();
  const router = useRouter();

  useEffect(() => {
    document.documentElement.lang = i18n.language;

    const handleLanguageChanged = (language: string): void => {
      if (!isLocale(language)) return;
      document.documentElement.lang = language;
      router.refresh();
    };

    i18n.on('languageChanged', handleLanguageChanged);
    return () => i18n.off('languageChanged', handleLanguageChanged);
  }, [i18n, router]);

  return null;
};
