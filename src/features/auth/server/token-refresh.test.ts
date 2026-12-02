/**
 * @jest-environment node
 */
import { http, HttpResponse } from 'msw';

import { server } from '@/test-utils/msw';

import { refreshTokens } from './token-refresh';

const REFRESH_URL = `${process.env.API_URL}/auth/refresh`;

describe('refreshTokens', () => {
  it('forwards the refresh cookie and returns the new Set-Cookie headers', async () => {
    server.use(
      http.post(REFRESH_URL, ({ cookies }) =>
        cookies.refresh_token === 'r-1'
          ? new HttpResponse(null, {
              status: 204,
              headers: [
                ['set-cookie', 'access_token=new-a; Path=/; HttpOnly'],
                ['set-cookie', 'refresh_token=new-r; Path=/; HttpOnly'],
              ],
            })
          : HttpResponse.json({}, { status: 401 }),
      ),
    );
    await expect(refreshTokens('r-1')).resolves.toEqual({
      isRefreshed: true,
      setCookies: ['access_token=new-a; Path=/; HttpOnly', 'refresh_token=new-r; Path=/; HttpOnly'],
    });
  });

  it('reports a rejected refresh token', async () => {
    server.use(http.post(REFRESH_URL, () => HttpResponse.json({}, { status: 401 })));
    await expect(refreshTokens('revoked')).resolves.toMatchObject({ isRefreshed: false });
  });

  it('reports failure when the backend is unreachable', async () => {
    server.use(http.post(REFRESH_URL, () => HttpResponse.error()));
    await expect(refreshTokens('r-1')).resolves.toEqual({ isRefreshed: false, setCookies: [] });
  });
});
