import { expect, test } from '@playwright/test';

import { hasBackend, loginAsTestUser, NEEDS_BACKEND } from './helpers';

test.describe('products', () => {
  test.skip(!hasBackend, NEEDS_BACKEND);

  test('searches and paginates through the URL', async ({ page }) => {
    await page.goto('/en/products');
    await expect(page.getByText('Page 1 of 3')).toBeVisible();

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText('Page 2 of 3')).toBeVisible();

    await page.getByRole('searchbox', { name: 'Search products' }).fill('product 12');
    await expect(page).toHaveURL(/q=product\+12|q=product%2012/);
    await expect(page.getByRole('link', { name: 'Sample product 12' })).toBeVisible();
    await expect(page.getByText('Page 1 of 1')).toBeVisible();
  });

  test('restores filters from a shared URL', async ({ page }) => {
    await page.goto('/en/products?q=product+1&page=1');
    await expect(page.getByRole('searchbox', { name: 'Search products' })).toHaveValue('product 1');
    await expect(page.getByRole('link', { name: 'Sample product 10' })).toBeVisible();
  });

  test('remembers the view mode after reload', async ({ page }) => {
    await page.goto('/en/products');
    await page.getByRole('button', { name: 'List view' }).click();
    await expect(page.getByRole('button', { name: 'Grid view' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Grid view' })).toBeVisible();
  });

  test('creates a product and opens its detail page', async ({ page }) => {
    const name = `E2E product ${Date.now()}`;
    await loginAsTestUser(page);
    await page.goto('/en/products/new');

    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('At least 2 characters')).toBeVisible();

    await page.getByLabel('Product name').fill(name);
    await page.getByLabel('Price').fill('42');
    await page.getByLabel('Status').selectOption('active');
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL(/\/en\/products\/[\w-]+$/);
    await expect(page.getByRole('heading', { name })).toBeVisible();

    await page.getByRole('link', { name: 'Back to list' }).click();
    await page.getByRole('searchbox', { name: 'Search products' }).fill(name);
    await expect(page.getByRole('link', { name })).toBeVisible();
  });

  test('shows not-found for an unknown product', async ({ page }) => {
    await page.goto('/en/products/does-not-exist');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
