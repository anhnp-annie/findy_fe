import { getSafeRedirectPath, isProtectedPath } from './config';

describe('getSafeRedirectPath', () => {
  it.each(['/en/products/new', '/vi/products?q=1'])('keeps the relative path %s', (path) => {
    expect(getSafeRedirectPath(path, '/fallback')).toBe(path);
  });

  it.each(['https://evil.com', '//evil.com', '/\\evil.com', 'products', null, 42])(
    'falls back for unsafe value %p',
    (value) => {
      expect(getSafeRedirectPath(value, '/fallback')).toBe('/fallback');
    },
  );
});

describe('isProtectedPath', () => {
  it('protects the configured path and its children', () => {
    expect([isProtectedPath('/products/new'), isProtectedPath('/products/new/x')]).toEqual([
      true,
      true,
    ]);
  });

  it('leaves public paths open', () => {
    expect([isProtectedPath('/products'), isProtectedPath('/login')]).toEqual([false, false]);
  });
});
