import { expect, test } from '@playwright/test';

import { getDemoCredentials, loginAsDemo, submitLogin } from './helpers';

test.describe('auth', () => {
  test('validates input on the client', async ({ page }) => {
    await page.goto('/en/login');
    await submitLogin(page, 'not-an-email', 'short');
    await expect(page.getByText('Invalid email address')).toBeVisible();
    await expect(page.getByText('At least 8 characters')).toBeVisible();
  });

  test('rejects wrong credentials', async ({ page }) => {
    await page.goto('/en/login');
    await submitLogin(page, getDemoCredentials().email, 'wrong-password-123');
    await expect(page.getByText('Incorrect email or password')).toBeVisible();
  });

  test('redirects a guest from a protected page and returns after login', async ({ page }) => {
    await page.goto('/en/products/new');
    await expect(page).toHaveURL(/\/en\/login\?next=%2Fen%2Fproducts%2Fnew$/);

    const { email, password } = getDemoCredentials();
    await submitLogin(page, email, password);
    await expect(page).toHaveURL(/\/en\/products\/new$/);
    await expect(page.getByRole('heading', { name: 'Add product' })).toBeVisible();
  });

  test('keeps a signed-in user away from the login page', async ({ page }) => {
    await loginAsDemo(page);
    await page.goto('/en/login');
    await expect(page).toHaveURL(/\/en\/products$/);
  });

  test('logs out and protects the page again', async ({ page }) => {
    await loginAsDemo(page);
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/en\/login$/);

    await page.goto('/en/products/new');
    await expect(page).toHaveURL(/\/en\/login\?next=/);
  });

  test('rejects product creation through the API without a session', async ({ request }) => {
    const response = await request.post('/api/products', {
      data: { name: 'Sneaky', price: 1, status: 'active' },
    });
    expect(response.status()).toBe(401);
  });
});
