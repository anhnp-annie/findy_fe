import { http, HttpResponse } from 'msw';

import { productFixture, productPageFixture } from './fixtures';

/** Default happy-path handlers. Override per test with `server.use(...)`. */
export const handlers = [
  http.get('*/api/products', () => HttpResponse.json(productPageFixture)),
  http.post('*/api/products', () => HttpResponse.json(productFixture, { status: 201 })),
];
