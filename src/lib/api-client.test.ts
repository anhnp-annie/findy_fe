import { http, HttpResponse } from 'msw';

import { server } from '@/test-utils/msw';

import { apiClient, ApiError } from './api-client';

describe('apiClient', () => {
  it('returns the parsed JSON body', async () => {
    server.use(http.get('*/api/ping', () => HttpResponse.json({ pong: true })));
    await expect(apiClient('/api/ping')).resolves.toEqual({ pong: true });
  });

  it('throws ApiError with status and body on failure', async () => {
    server.use(http.get('*/api/ping', () => HttpResponse.json({ error: 'NOPE' }, { status: 418 })));
    await expect(apiClient('/api/ping')).rejects.toMatchObject({
      constructor: ApiError,
      status: 418,
      body: { error: 'NOPE' },
    });
  });
});
