import { Suspense } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

import { I18nProvider } from '@/i18n';
import { getLocaleResources } from '@/i18n/resources';

import type { RenderResult } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';

import type { TLocale } from '@/i18n';

interface IRenderOptions {
  locale?: TLocale;
  searchParams?: string;
}

export const renderWithProviders = (
  ui: ReactElement,
  { locale = 'en', searchParams = '' }: IRenderOptions = {},
): RenderResult & { queryClient: QueryClient } => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <I18nProvider locale={locale} resources={getLocaleResources(locale)}>
        <NuqsTestingAdapter searchParams={searchParams}>
          <Suspense fallback={<p>loading</p>}>{children}</Suspense>
        </NuqsTestingAdapter>
      </I18nProvider>
    </QueryClientProvider>
  );

  return Object.assign(render(ui, { wrapper: Wrapper }), { queryClient });
};
