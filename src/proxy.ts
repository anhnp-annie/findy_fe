import { NextResponse } from 'next/server';

import { DEFAULT_LOCALE, isLocale, LOCALES } from '@/i18n/config';

import type { NextRequest } from 'next/server';

import type { TLocale } from '@/i18n/config';

const getPreferredLocale = (request: NextRequest): TLocale => {
  const header = request.headers.get('accept-language') ?? '';
  const preferred = header
    .split(',')
    .map((part) => part.split(';')[0]?.trim().slice(0, 2).toLowerCase() ?? '')
    .find(isLocale);
  return preferred ?? DEFAULT_LOCALE;
};

/** Redirects locale-less paths (e.g. /products) to /<locale>/products. */
export const proxy = (request: NextRequest): NextResponse => {
  const { pathname } = request.nextUrl;
  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${getPreferredLocale(request)}${pathname}`;
  return NextResponse.redirect(url);
};

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
