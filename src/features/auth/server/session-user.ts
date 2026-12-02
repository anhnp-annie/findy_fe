import { cache } from 'react';

import { redirect, unstable_rethrow as rethrowNextError } from 'next/navigation';
import 'server-only';

import { isApiError } from '@/lib';
import { logger } from '@/lib/logger';
import { serverApiClient } from '@/lib/server-api';

import { AUTH_ENDPOINTS, LOGIN_PATH } from '../config';

import type { IAuthUser } from '../types';

/**
 * Who is signed in, according to the backend (GET /auth/me), once per request.
 * This is the authoritative check — proxy.ts only looks at cookie presence.
 * Fails closed: 401 or an unreachable backend both mean "no user".
 */
export const getSessionUser = cache(async (): Promise<IAuthUser | null> => {
  try {
    return await serverApiClient<IAuthUser>(AUTH_ENDPOINTS.me);
  } catch (error) {
    // Let Next.js handle its own control-flow errors (prerender bail-outs, redirects).
    rethrowNextError(error);
    if (!isApiError(error, 401)) logger.error({ err: error }, 'auth.me.failed');
    return null;
  }
});

/** Server Components only: redirects to the login page when signed out. */
export const requireUser = async (): Promise<IAuthUser> => {
  const user = await getSessionUser();
  if (!user) redirect(LOGIN_PATH);
  return user;
};
