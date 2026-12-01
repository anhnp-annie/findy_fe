/**
 * @jest-environment node
 */
import { login, logout } from './actions';
import { SESSION_COOKIE } from './config';

const mockCookieStore = { set: jest.fn(), delete: jest.fn() };
const mockRedirect = jest.fn((url: string) => {
  throw new Error(`REDIRECT:${url}`);
});

jest.mock('next/headers', () => ({ cookies: async () => mockCookieStore }));
jest.mock('next/navigation', () => ({ redirect: (url: string) => mockRedirect(url) }));
jest.mock('@/lib/logger', () => ({ logger: { info: jest.fn(), warn: jest.fn() } }));

const credentials = {
  email: process.env.AUTH_DEMO_EMAIL,
  password: process.env.AUTH_DEMO_PASSWORD,
};

describe('login action', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects malformed input without touching cookies', async () => {
    await expect(login({ email: 'nope' }, 'en', null)).resolves.toEqual({
      error: 'auth.invalidInput',
    });
    expect(mockCookieStore.set).not.toHaveBeenCalled();
  });

  it('rejects wrong credentials', async () => {
    const result = await login({ ...credentials, password: 'wrong-password' }, 'en', null);
    expect(result).toEqual({ error: 'auth.invalidCredentials' });
  });

  it('sets an httpOnly session cookie and redirects to ?next', async () => {
    await expect(login(credentials, 'en', '/en/products/new')).rejects.toThrow(
      'REDIRECT:/en/products/new',
    );
    expect(mockCookieStore.set).toHaveBeenCalledWith(
      SESSION_COOKIE,
      expect.any(String),
      expect.objectContaining({ httpOnly: true, sameSite: 'lax' }),
    );
  });

  it('ignores an external ?next and uses the default page', async () => {
    await expect(login(credentials, 'vi', 'https://evil.com')).rejects.toThrow(
      'REDIRECT:/vi/products',
    );
  });
});

describe('logout action', () => {
  it('deletes the session cookie and goes to login', async () => {
    await expect(logout('en')).rejects.toThrow('REDIRECT:/en/login');
    expect(mockCookieStore.delete).toHaveBeenCalledWith(SESSION_COOKIE);
  });
});
