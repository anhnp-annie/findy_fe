import { Suspense } from 'react';

import Link from 'next/link';

import { UserMenu } from '@/features/auth/server';
import { getTranslation } from '@/i18n/server';

import { LocaleSwitcher } from './locale-switcher';

export const SiteHeader = async () => {
  const { t, locale } = await getTranslation('common');

  return (
    <header className="flex items-center justify-between border-b px-6 py-3">
      <nav className="flex gap-4">
        <Link href={`/${locale}`}>{t('nav.home')}</Link>
        <Link href={`/${locale}/products`}>{t('nav.products')}</Link>
      </nav>
      <div className="flex items-center gap-4">
        {/* Session read is request-time: streamed in without blocking the static shell. */}
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
        <Suspense fallback={null}>
          <LocaleSwitcher />
        </Suspense>
      </div>
    </header>
  );
};
