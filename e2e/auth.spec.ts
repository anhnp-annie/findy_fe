import { expect, test } from '@playwright/test';

test.describe('login form', () => {
  test('validates input before submitting', async ({ page }) => {
    await page.goto('/en/login');
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(page.getByText('Invalid email address')).toBeVisible();
    await expect(page.getByText('At least 8 characters')).toBeVisible();
  });

  test('accepts valid credentials in demo mode', async ({ page }) => {
    await page.goto('/en/login');
    await page.getByLabel('Email').fill('demo@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Log in' }).click();

    await expect(page.getByRole('status')).toHaveText(
      'Demo form: no auth provider is connected yet.',
    );
  });
});
