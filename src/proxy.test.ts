/**
 * @jest-environment node
 */
import { http, HttpResponse } from 'msw';
import { NextRequest } from 'next/server';

import { server } from '@/test-utils/msw';

import { proxy } from './proxy';

const BASE_URL = 'http://localhost:3000';
const REFRESH_URL = `${process.env.API_URL}/auth/refresh`;

interface IRequestOptions {
  cookies?: Record<string, string>;
  language?: string;
}

const makeRequest = (path: string, { cookies = {}, language = 'en-US' }: IRequestOptions = {}) => {
  const headers = new Headers({ 'accept-language': language });
  const cookieHeader = Object.entries(cookies)
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
  if (cookieHeader) headers.set('cookie', cookieHeader);
  return new NextRequest(`${BASE_URL}${path}`, { headers });
};

const getLocation = (response: Response): string | null => response.headers.get('location');

describe('proxy', () => {
  it('adds the preferred locale to locale-less paths', async () => {
    const response = await proxy(makeRequest('/products?q=1', { language: 'vi-VN,vi;q=0.9' }));
    expect(getLocation(response)).toBe(`${BASE_URL}/vi/products?q=1`);
  });

  it('redirects a guest from a protected page to login with ?next', async () => {
    const response = await proxy(makeRequest('/en/products/new'));
    expect(getLocation(response)).toBe(`${BASE_URL}/en/login?next=%2Fen%2Fproducts%2Fnew`);
  });

  it('lets a request with an access cookie through', async () => {
    const response = await proxy(
      makeRequest('/en/products/new', { cookies: { access_token: 'a-1' } }),
    );
    expect(getLocation(response)).toBeNull();
  });

  it('refreshes on the server when only the refresh cookie is left', async () => {
    server.use(
      http.post(
        REFRESH_URL,
        () =>
          new HttpResponse(null, {
            status: 204,
            headers: [
              ['set-cookie', 'access_token=a-2; Path=/; HttpOnly'],
              ['set-cookie', 'refresh_token=r-2; Path=/; HttpOnly'],
            ],
          }),
      ),
    );
    const response = await proxy(
      makeRequest('/en/products/new', { cookies: { refresh_token: 'r-1' } }),
    );
    expect({
      location: getLocation(response),
      setCookies: response.headers.getSetCookie().map((cookie) => cookie.split(';')[0]),
    }).toEqual({ location: null, setCookies: ['access_token=a-2', 'refresh_token=r-2'] });
  });

  it('sends the user to login when the refresh token is rejected', async () => {
    server.use(http.post(REFRESH_URL, () => HttpResponse.json({}, { status: 401 })));
    const response = await proxy(
      makeRequest('/en/products/new', { cookies: { refresh_token: 'revoked' } }),
    );
    expect(getLocation(response)).toContain('/en/login');
  });

  it('sends a signed-in user away from the login page', async () => {
    const response = await proxy(makeRequest('/vi/login', { cookies: { access_token: 'a-1' } }));
    expect(getLocation(response)).toBe(`${BASE_URL}/vi/products`);
  });

  it('leaves public pages alone for guests', async () => {
    const response = await proxy(makeRequest('/en/products'));
    expect(getLocation(response)).toBeNull();
  });
});
