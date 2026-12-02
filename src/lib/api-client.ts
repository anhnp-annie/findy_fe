import { env } from '@/env';
import { AUTH_ENDPOINTS } from '@/features/auth/config';

import { readResponse, withJsonHeaders } from './http';

const AUTH_PATHS: readonly string[] = Object.values(AUTH_ENDPOINTS);

const send = async (path: string, init?: RequestInit): Promise<Response> =>
  fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    ...init,
    headers: withJsonHeaders(init),
    credentials: 'include',
  });

let refreshInFlight: Promise<boolean> | null = null;

/** One refresh at a time: concurrent 401s wait for the same rotation. */
const refreshSession = async (): Promise<boolean> => {
  refreshInFlight ??= send(AUTH_ENDPOINTS.refresh, { method: 'POST', body: '{}' })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshInFlight = null;
    });
  return refreshInFlight;
};

/**
 * Browser → backend client. On 401 it refreshes the session once and retries,
 * so an expired access token is invisible to callers.
 */
export const apiClient = async <TResponse>(
  path: string,
  init?: RequestInit,
): Promise<TResponse> => {
  let response = await send(path, init);
  const canRefresh = response.status === 401 && !AUTH_PATHS.includes(path);
  if (canRefresh && (await refreshSession())) response = await send(path, init);
  return readResponse<TResponse>(response);
};
