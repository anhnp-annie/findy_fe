import { Suspense } from 'react';

import { Geist, Geist_Mono as GeistMono } from 'next/font/google';

import { AppShell } from '@/components/common';
import { APP_NAME } from '@/constants';
import { DEFAULT_LOCALE } from '@/i18n';

import './globals.css';

import type { Metadata } from 'next';

const geistSans = Geist({ variable: '--font-sans', subsets: ['latin', 'vietnamese'] });
const geistMono = GeistMono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { template: `%s | ${APP_NAME}`, default: APP_NAME },
  description: 'Next.js App Router boilerplate',
};

/**
 * Static shell. The locale comes from a cookie / Accept-Language (request-time), so everything
 * that needs it renders inside <Suspense> in AppShell; LocaleSync sets <html lang> on the client.
 */
const RootLayout = ({ children }: LayoutProps<'/'>) => (
  <html
    suppressHydrationWarning
    className={`${geistSans.variable} ${geistMono.variable}`}
    lang={DEFAULT_LOCALE}
  >
    <body className="min-h-screen antialiased">
      <Suspense fallback={null}>
        <AppShell>{children}</AppShell>
      </Suspense>
    </body>
  </html>
);

export default RootLayout;
