import { NextResponse } from 'next/server';

import {
  ACCESS_TOKEN_COOKIE,
  AFTER_LOGIN_PATH,
  isProtectedPath,
  LOGIN_PATH,
  REFRESH_TOKEN_COOKIE,
} from '@/features/auth/config';
// Direct file import: the auth/server barrel also pulls in Server Component code.
import { refreshTokens } from '@/features/auth/server/token-refresh';

import type { NextRequest } from 'next/server';

const redirectTo = (request: NextRequest, pathname: string, next?: string): NextResponse => {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = next === undefined ? '' : new URLSearchParams({ next }).toString();
  return NextResponse.redirect(url);
};

/** "name=value; Path=/; HttpOnly" → ["name", "value"] */
const parseSetCookie = (setCookie: string): [string, string] => {
  const [pair = ''] = setCookie.split(';');
  const separatorIndex = pair.indexOf('=');
  return [pair.slice(0, separatorIndex).trim(), pair.slice(separatorIndex + 1).trim()];
};

/**
 * Optimistic session check: cookie presence only (no signature check here — the backend
 * verifies the token on every API call, and getSessionUser() asks GET /auth/me).
 * The backend sets the access cookie's Max-Age to the token lifetime, so a missing access
 * cookie with a refresh cookie means "expired": refresh on the server, copy the new cookies
 * into this request (so Server Components see them) and forward Set-Cookie to the browser.
 */
const resolveSession = async (
  request: NextRequest,
): Promise<{ isAuthenticated: boolean; setCookies: string[] }> => {
  if (request.cookies.has(ACCESS_TOKEN_COOKIE)) return { isAuthenticated: true, setCookies: [] };
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  if (!refreshToken) return { isAuthenticated: false, setCookies: [] };

  const { isRefreshed, setCookies } = await refreshTokens(refreshToken);
  setCookies.map(parseSetCookie).forEach(([name, value]) => request.cookies.set(name, value));
  return {
    isAuthenticated: isRefreshed && Boolean(request.cookies.get(ACCESS_TOKEN_COOKIE)?.value),
    setCookies,
  };
};

/**
 * Optimistic auth from cookies (see resolveSession). The authoritative checks are
 * getSessionUser() (GET /auth/me) in Server Components, and the backend itself.
 * Locale is not part of the URL: it is resolved from a cookie / Accept-Language (i18n/server).
 */
export const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const { pathname, search } = request.nextUrl;
  const { isAuthenticated, setCookies } = await resolveSession(request);

  let response: NextResponse;
  if (!isAuthenticated && isProtectedPath(pathname)) {
    response = redirectTo(request, LOGIN_PATH, `${pathname}${search}`);
  } else if (isAuthenticated && pathname === LOGIN_PATH) {
    response = redirectTo(request, AFTER_LOGIN_PATH);
  } else {
    response = NextResponse.next({ request: { headers: request.headers } });
  }
  setCookies.forEach((setCookie) => response.headers.append('set-cookie', setCookie));
  return response;
};

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
