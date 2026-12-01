/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';

import { SESSION_COOKIE } from '@/features/auth/config';
import { encryptSession } from '@/features/auth/server/session-token';

import { proxy } from './proxy';

const BASE_URL = 'http://localhost:3000';

const makeRequest = (
  path: string,
  { token, language = 'en-US' } = {} as { token?: string; language?: string },
) => {
  const headers = new Headers({ 'accept-language': language });
  if (token) headers.set('cookie', `${SESSION_COOKIE}=${token}`);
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

  it('lets a signed-in user through to a protected page', async () => {
    const token = await encryptSession({ userId: 'demo-user' });
    const response = await proxy(makeRequest('/en/products/new', { token }));
    expect(getLocation(response)).toBeNull();
  });

  it('treats a forged cookie as a guest', async () => {
    const response = await proxy(makeRequest('/en/products/new', { token: 'forged.token.value' }));
    expect(getLocation(response)).toContain('/en/login');
  });

  it('sends a signed-in user away from the login page', async () => {
    const token = await encryptSession({ userId: 'demo-user' });
    const response = await proxy(makeRequest('/vi/login', { token }));
    expect(getLocation(response)).toBe(`${BASE_URL}/vi/products`);
  });

  it('leaves public pages alone', async () => {
    const response = await proxy(makeRequest('/en/products'));
    expect(getLocation(response)).toBeNull();
  });
});
