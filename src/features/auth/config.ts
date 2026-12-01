/** Route-level auth config. Paths are WITHOUT the locale prefix. Shared by proxy, server guards and UI. */
export const SESSION_COOKIE = 'session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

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
