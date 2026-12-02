import { cookies } from 'next/headers';
import 'server-only';

import { env } from '@/env';

import { readResponse, withJsonHeaders } from '../http';

/**
 * Next server → backend client. Forwards the visitor's cookies (access_token) so the
 * backend authorizes the call. Reads request cookies: use inside <Suspense> / request scope.
 * Token refresh is done earlier by proxy.ts, so no retry here.
 */
export const serverApiClient = async <TResponse>(
  path: string,
  init?: RequestInit,
): Promise<TResponse> => {
  const headers = withJsonHeaders(init);
  const cookieHeader = (await cookies()).toString();
  if (cookieHeader) headers.set('cookie', cookieHeader);
  return readResponse<TResponse>(await fetch(`${env.API_URL}${path}`, { ...init, headers }));
};
