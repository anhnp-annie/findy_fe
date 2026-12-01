/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';

import { resetProductStore } from '@/features/product/server';

import { GET, POST } from './route';

import type { ISessionUser } from '@/features/auth';

const mockGetSessionUser = jest.fn<Promise<ISessionUser | null>, []>();
jest.mock('@/lib/logger', () => ({ logger: { info: jest.fn() } }));
jest.mock('@/features/auth/server', () => ({
  getSessionUser: async () => mockGetSessionUser(),
}));

const BASE_URL = 'http://localhost/api/products';

describe('/api/products', () => {
  beforeEach(() => {
    resetProductStore();
    mockGetSessionUser.mockResolvedValue({ id: 'demo-user', name: 'Demo User' });
  });

  it('POST returns 401 without a session', async () => {
    mockGetSessionUser.mockResolvedValue(null);
    const response = await POST(
      new NextRequest(BASE_URL, {
        method: 'POST',
        body: JSON.stringify({ name: 'Coffee', price: 5, status: 'active' }),
      }),
    );
    expect(response.status).toBe(401);
  });

  it('GET filters and paginates products', async () => {
    const response = await GET(new NextRequest(`${BASE_URL}?q=product 1&page=1`));
    const body = (await response.json()) as { items: { name: string }[]; total: number };
    expect(body.items.map((item) => item.name)).toEqual([
      'Sample product 1',
      'Sample product 10',
      'Sample product 11',
      'Sample product 12',
    ]);
  });

  it('POST returns 400 for an invalid body', async () => {
    const response = await POST(
      new NextRequest(BASE_URL, { method: 'POST', body: JSON.stringify({ name: '' }) }),
    );
    expect(response.status).toBe(400);
  });

  it('POST creates a product', async () => {
    const response = await POST(
      new NextRequest(BASE_URL, {
        method: 'POST',
        body: JSON.stringify({ name: 'Coffee', price: 5, status: 'active' }),
      }),
    );
    expect(response.status).toBe(201);
  });
});
