import { NextResponse } from 'next/server';

import {
  AFTER_LOGIN_PATH,
  isProtectedPath,
  LOGIN_PATH,
  SESSION_COOKIE,
} from '@/features/auth/config';
// Direct file import: the auth/server barrel also pulls in Server Component code.
import { decryptSession } from '@/features/auth/server/session-token';
import { DEFAULT_LOCALE, isLocale } from '@/i18n/config';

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

/** Splits "/vi/products/new" into { locale: "vi", path: "/products/new" }. */
const splitLocale = (pathname: string): { locale: TLocale | null; path: string } => {
  const [, firstSegment = '', ...rest] = pathname.split('/');
  return isLocale(firstSegment)
    ? { locale: firstSegment, path: `/${rest.join('/')}` }
    : { locale: null, path: pathname };
};

const redirectTo = (request: NextRequest, pathname: string, next?: string): NextResponse => {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  if (next !== undefined) url.search = new URLSearchParams({ next }).toString();
  return NextResponse.redirect(url);
};

/**
 * 1. Locale: /products → /<locale>/products.
 * 2. Optimistic auth: only decrypts the cookie (no DB). The real check is the server DAL
 *    (AuthGuard / getSessionUser) in pages, Route Handlers and Server Actions.
 */
export const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const { pathname, search } = request.nextUrl;
  const { locale, path } = splitLocale(pathname);
  if (!locale) return redirectTo(request, `/${getPreferredLocale(request)}${pathname}`);

  const session = await decryptSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session && isProtectedPath(path)) {
    return redirectTo(request, `/${locale}${LOGIN_PATH}`, `${pathname}${search}`);
  }
  if (session && path === LOGIN_PATH)
    return redirectTo(request, `/${locale}${AFTER_LOGIN_PATH}`, undefined);

  return NextResponse.next();
};

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
