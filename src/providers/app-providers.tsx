'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

import { I18nProvider, LocaleSync } from '@/i18n';
import { getQueryClient } from '@/lib';

import type { ReactNode } from 'react';

import type { TLocale, TLocaleResources } from '@/i18n';

interface IAppProvidersProps {
  locale: TLocale;
  resources: TLocaleResources;
  children: ReactNode;
}

export const AppProviders = ({ locale, resources, children }: IAppProvidersProps) => (
  <QueryClientProvider client={getQueryClient()}>
    <I18nProvider locale={locale} resources={resources}>
      <LocaleSync />
      <NuqsAdapter>{children}</NuqsAdapter>
    </I18nProvider>
    {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
  </QueryClientProvider>
);
