import { Geist } from 'next/font/google';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui';
import { APP_NAME } from '@/constants';

import './globals.css';

import type { Metadata } from 'next';

const geistSans = Geist({ variable: '--font-sans', subsets: ['latin', 'vietnamese'] });

export const metadata: Metadata = { title: `404 | ${APP_NAME}` };

/**
 * 404 for URLs that match no route. The root layout is dynamic ([locale]), so this page
 * renders its own <html> and cannot know the locale: it is bilingual and links to "/",
 * which proxy.ts redirects to the visitor's locale.
 * `notFound()` inside a route renders `[locale]/not-found.tsx` instead.
 */
const GlobalNotFound = () => (
  <html className={geistSans.variable} lang="vi">
    <body className="flex min-h-screen items-center justify-center antialiased">
      <main className="flex flex-col items-center gap-4 text-center">
        <p className="text-6xl font-semibold">404</p>
        <h1 className="text-xl font-semibold">Không tìm thấy trang · Page not found</h1>
        <Link className={buttonVariants({ variant: 'outline' })} href="/">
          Về trang chủ · Back to home
        </Link>
      </main>
    </body>
  </html>
);

export default GlobalNotFound;
