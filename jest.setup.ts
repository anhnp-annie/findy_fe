import '@testing-library/jest-dom';

import { server } from '@/test-utils/msw';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
