import { getLocale, getLocaleResources } from '@/i18n/server';
import { AppProviders } from '@/providers';

import { SiteHeader } from './site-header';

import type { ReactNode } from 'react';

/** Detects the visitor locale (request-time) and mounts providers + chrome. Render inside <Suspense>. */
export const AppShell = async ({ children }: { children: ReactNode }) => {
  const locale = await getLocale();
  return (
    <AppProviders locale={locale} resources={getLocaleResources(locale)}>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </AppProviders>
  );
};
