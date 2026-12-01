'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { LOCALES } from '@/i18n';

/** Swaps the first path segment. Reads usePathname, so render it inside <Suspense>. */
export const LocaleSwitcher = () => {
  const pathname = usePathname();
  const [, , ...rest] = pathname.split('/');

  return (
    <div className="flex gap-2 text-sm">
      {LOCALES.map((locale) => (
        <Link key={locale} className="uppercase underline" href={`/${[locale, ...rest].join('/')}`}>
          {locale}
        </Link>
      ))}
    </div>
  );
};
