import 'server-only';

import { env } from '@/env';

import { AUTH_ENDPOINTS, REFRESH_TOKEN_COOKIE } from '../config';

export interface IRefreshResult {
  isRefreshed: boolean;
  setCookies: string[];
}

/** Server-side refresh (used by proxy.ts): returns the backend's Set-Cookie headers to forward. */
export const refreshTokens = async (refreshToken: string): Promise<IRefreshResult> => {
  try {
    const response = await fetch(`${env.API_URL}${AUTH_ENDPOINTS.refresh}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        cookie: `${REFRESH_TOKEN_COOKIE}=${refreshToken}`,
      },
      body: '{}',
    });
    return { isRefreshed: response.ok, setCookies: response.headers.getSetCookie() };
  } catch {
    return { isRefreshed: false, setCookies: [] };
  }
};
