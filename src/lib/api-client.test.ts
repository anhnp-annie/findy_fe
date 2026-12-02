import { http, HttpResponse } from 'msw';

import { server } from '@/test-utils/msw';

import { apiClient } from './api-client';
import { ApiError } from './http';

describe('apiClient', () => {
  it('returns the parsed JSON body', async () => {
    server.use(http.get('*/ping', () => HttpResponse.json({ pong: true })));
    await expect(apiClient('/ping')).resolves.toEqual({ pong: true });
  });

  it('throws ApiError with status and body on failure', async () => {
    server.use(http.get('*/ping', () => HttpResponse.json({ error: 'NOPE' }, { status: 418 })));
    await expect(apiClient('/ping')).rejects.toMatchObject({
      constructor: ApiError,
      status: 418,
      body: { error: 'NOPE' },
    });
  });

  it('refreshes the session once on 401 and retries the request', async () => {
    let attempts = 0;
    server.use(
      http.get('*/me-data', () => {
        attempts += 1;
        return attempts === 1
          ? HttpResponse.json({}, { status: 401 })
          : HttpResponse.json({ ok: true });
      }),
      http.post('*/auth/refresh', () => new HttpResponse(null, { status: 204 })),
    );
    await expect(apiClient('/me-data')).resolves.toEqual({ ok: true });
  });

  it('surfaces 401 when the refresh fails', async () => {
    server.use(
      http.get('*/me-data', () => HttpResponse.json({}, { status: 401 })),
      http.post('*/auth/refresh', () => HttpResponse.json({}, { status: 401 })),
    );
    await expect(apiClient('/me-data')).rejects.toMatchObject({ status: 401 });
  });

  it('shares one refresh between concurrent 401s', async () => {
    let refreshCalls = 0;
    let isRefreshed = false;
    server.use(
      http.get('*/me-data', () =>
        isRefreshed ? HttpResponse.json({ ok: true }) : HttpResponse.json({}, { status: 401 }),
      ),
      http.post('*/auth/refresh', () => {
        refreshCalls += 1;
        isRefreshed = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await Promise.all([apiClient('/me-data'), apiClient('/me-data')]);
    expect(refreshCalls).toBe(1);
  });

  it('does not try to refresh when the login itself returns 401', async () => {
    const refresh = jest.fn();
    server.use(
      http.post('*/auth/login', () => HttpResponse.json({}, { status: 401 })),
      http.post('*/auth/refresh', () => {
        refresh();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    await expect(apiClient('/auth/login', { method: 'POST', body: '{}' })).rejects.toMatchObject({
      status: 401,
    });
    expect(refresh).not.toHaveBeenCalled();
  });
});
