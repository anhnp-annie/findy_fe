import { Geist, Geist_Mono as GeistMono } from 'next/font/google';
import { notFound } from 'next/navigation';

import { SiteHeader } from '@/components/common';
import { APP_NAME } from '@/constants';
import { isLocale, LOCALES } from '@/i18n';
import { getLocaleResources } from '@/i18n/server';
import { AppProviders } from '@/providers';

import '../globals.css';

import type { Metadata } from 'next';

const geistSans = Geist({ variable: '--font-sans', subsets: ['latin', 'vietnamese'] });
const geistMono = GeistMono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { template: `%s | ${APP_NAME}`, default: APP_NAME },
  description: 'Next.js App Router boilerplate',
};

export const generateStaticParams = (): { locale: string }[] =>
  LOCALES.map((locale) => ({ locale }));

const LocaleLayout = async ({ children, params }: LayoutProps<'/[locale]'>) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html className={`${geistSans.variable} ${geistMono.variable}`} lang={locale}>
      <body className="min-h-screen antialiased">
        <AppProviders locale={locale} resources={getLocaleResources(locale)}>
          <SiteHeader />
          <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
        </AppProviders>
      </body>
    </html>
  );
};

export default LocaleLayout;
