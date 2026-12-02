import { expect, test } from '@playwright/test';

test.describe('i18n without locale in the URL', () => {
  test('detects the browser language (en-US → English)', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test.describe('with a Vietnamese browser', () => {
    test.use({ locale: 'vi-VN' });

    test('detects Vietnamese', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('link', { name: 'Trang chủ' })).toBeVisible();
    });
  });

  test('switches language in place and remembers it', async ({ page }) => {
    await page.goto('/products');
    await page.getByRole('button', { name: 'vi', exact: true }).click();

    await expect(page.getByRole('link', { name: 'Trang chủ' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sản phẩm' })).toBeVisible();
    await expect(page).toHaveURL(/\/products$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');

    await page.reload();
    await expect(page.getByRole('link', { name: 'Trang chủ' })).toBeVisible();
  });

  test('renders the localized not-found page for unknown URLs', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
