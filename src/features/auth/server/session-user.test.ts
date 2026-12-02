/**
 * @jest-environment node
 */
import { http, HttpResponse } from 'msw';

import { server } from '@/test-utils/msw';

import { getSessionUser } from './session-user';

const mockCookieHeader = jest.fn<string, []>();
jest.mock('next/headers', () => ({
  cookies: async () => ({ toString: () => mockCookieHeader() }),
}));
jest.mock('@/i18n/server', () => ({ getLocale: async () => 'en' }));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

const user = { id: 'demo-user', name: 'Demo User', email: 'demo@example.com', roles: ['user'] };

describe('getSessionUser', () => {
  it('asks the backend /auth/me with the visitor cookies', async () => {
    mockCookieHeader.mockReturnValue('access_token=a-1');
    server.use(
      http.get(`${process.env.API_URL}/auth/me`, ({ cookies }) =>
        cookies.access_token === 'a-1'
          ? HttpResponse.json(user)
          : HttpResponse.json({}, { status: 401 }),
      ),
    );
    await expect(getSessionUser()).resolves.toEqual(user);
  });

  it('returns null when the backend says 401', async () => {
    mockCookieHeader.mockReturnValue('');
    server.use(
      http.get(`${process.env.API_URL}/auth/me`, () => HttpResponse.json({}, { status: 401 })),
    );
    await expect(getSessionUser()).resolves.toBeNull();
  });

  it('fails closed (no user) when the backend is unreachable', async () => {
    mockCookieHeader.mockReturnValue('access_token=a-1');
    server.use(http.get(`${process.env.API_URL}/auth/me`, () => HttpResponse.error()));
    await expect(getSessionUser()).resolves.toBeNull();
  });
});
