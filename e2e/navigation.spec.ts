import { expect, test } from '@playwright/test';

test.describe('navigation and i18n', () => {
  test('redirects / to the browser locale', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole('heading', { name: 'Next.js Boilerplate' })).toBeVisible();
  });

  test('switches locale and keeps the current path', async ({ page }) => {
    await page.goto('/en/products');
    await page.getByRole('link', { name: 'vi', exact: true }).click();
    await expect(page).toHaveURL(/\/vi\/products$/);
    await expect(page.getByRole('heading', { name: 'Sản phẩm' })).toBeVisible();
  });

  test('renders global-not-found for URLs that match no route', async ({ page }) => {
    const response = await page.goto('/en/this-page-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: /Page not found/ })).toBeVisible();
  });
});
