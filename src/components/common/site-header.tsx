import { Suspense } from 'react';

import Link from 'next/link';

import { getTranslation } from '@/i18n/server';

import { LocaleSwitcher } from './locale-switcher';

export const SiteHeader = async () => {
  const { t, locale } = await getTranslation('common');

  return (
    <header className="flex items-center justify-between border-b px-6 py-3">
      <nav className="flex gap-4">
        <Link href={`/${locale}`}>{t('nav.home')}</Link>
        <Link href={`/${locale}/products`}>{t('nav.products')}</Link>
        <Link href={`/${locale}/login`}>{t('nav.login')}</Link>
      </nav>
      <Suspense fallback={null}>
        <LocaleSwitcher />
      </Suspense>
    </header>
  );
};
