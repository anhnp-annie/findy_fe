/**
 * Auth contract with the backend (cookie-based JWT). Paths are WITHOUT the locale prefix.
 * The backend sets both cookies (httpOnly) on a domain shared with this app.
 */
export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

export const AUTH_ENDPOINTS = {
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
} as const;

export const LOGIN_PATH = '/login';
export const AFTER_LOGIN_PATH = '/products';
export const PROTECTED_PATHS = ['/products/new'] as const;

export const isProtectedPath = (path: string): boolean =>
  PROTECTED_PATHS.some(
    (protectedPath) => path === protectedPath || path.startsWith(`${protectedPath}/`),
  );

/** Only same-origin relative paths are allowed as a post-login target (prevents open redirects). */
export const getSafeRedirectPath = (value: unknown, fallback: string): string => {
  if (typeof value !== 'string') return fallback;
  const isRelativePath =
    value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\');
  return isRelativePath ? value : fallback;
};
