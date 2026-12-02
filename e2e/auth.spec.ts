import { expect, test } from '@playwright/test';

import {
  getTestCredentials,
  hasBackend,
  loginAsTestUser,
  NEEDS_BACKEND,
  submitLogin,
} from './helpers';

test.describe('auth (no backend needed)', () => {
  test('validates input on the client', async ({ page }) => {
    await page.goto('/en/login');
    await submitLogin(page, 'not-an-email', 'short');
    await expect(page.getByText('Invalid email address')).toBeVisible();
    await expect(page.getByText('At least 8 characters')).toBeVisible();
  });

  test('redirects a guest from a protected page to login with ?next', async ({ page }) => {
    await page.goto('/en/products/new');
    await expect(page).toHaveURL(/\/en\/login\?next=%2Fen%2Fproducts%2Fnew$/);
  });
});

test.describe('auth (with backend)', () => {
  test.skip(!hasBackend, NEEDS_BACKEND);

  test('rejects wrong credentials', async ({ page }) => {
    await page.goto('/en/login');
    await submitLogin(page, getTestCredentials().email, 'wrong-password-123');
    await expect(page.getByText('Incorrect email or password')).toBeVisible();
  });

  test('returns to the protected page after login', async ({ page }) => {
    await page.goto('/en/products/new');
    const { email, password } = getTestCredentials();
    await submitLogin(page, email, password);
    await expect(page).toHaveURL(/\/en\/products\/new$/);
    await expect(page.getByRole('heading', { name: 'Add product' })).toBeVisible();
  });

  test('keeps a signed-in user away from the login page', async ({ page }) => {
    await loginAsTestUser(page);
    await page.goto('/en/login');
    await expect(page).toHaveURL(/\/en\/products$/);
  });

  test('silently refreshes when the access cookie is gone', async ({ page, context }) => {
    await loginAsTestUser(page);
    await context.clearCookies({ name: 'access_token' });
    await page.goto('/en/products/new');
    await expect(page).toHaveURL(/\/en\/products\/new$/);
  });

  test('logs out and protects the page again', async ({ page }) => {
    await loginAsTestUser(page);
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/en\/login$/);
    await page.goto('/en/products/new');
    await expect(page).toHaveURL(/\/en\/login\?next=/);
  });
});
