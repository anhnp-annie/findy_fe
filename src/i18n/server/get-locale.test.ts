/**
 * @jest-environment node
 */
import { getLocale } from '.';

const mockCookie = jest.fn<{ value: string } | undefined, []>();
const mockAcceptLanguage = jest.fn<string | null, []>();
jest.mock('next/headers', () => ({
  cookies: async () => ({ get: () => mockCookie() }),
  headers: async () => ({ get: () => mockAcceptLanguage() }),
}));

describe('getLocale', () => {
  beforeEach(() => jest.clearAllMocks());

  it('prefers the saved cookie', async () => {
    mockCookie.mockReturnValue({ value: 'en' });
    mockAcceptLanguage.mockReturnValue('vi-VN');
    await expect(getLocale()).resolves.toBe('en');
  });

  it('falls back to the browser language', async () => {
    mockCookie.mockReturnValue(undefined);
    mockAcceptLanguage.mockReturnValue('en-US,en;q=0.9');
    await expect(getLocale()).resolves.toBe('en');
  });

  it('ignores an unsupported cookie and uses the default locale last', async () => {
    mockCookie.mockReturnValue({ value: 'fr' });
    mockAcceptLanguage.mockReturnValue('fr-FR');
    await expect(getLocale()).resolves.toBe('vi');
  });
});
