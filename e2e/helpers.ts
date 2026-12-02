import { expect } from '@playwright/test';

import type { Page } from '@playwright/test';

/**
 * Specs that need a running backend (real login, product data) only run when a test account
 * is configured: set E2E_USER_EMAIL and E2E_USER_PASSWORD (and point API_URL /
 * NEXT_PUBLIC_API_URL at that backend).
 */
export const hasBackend = Boolean(process.env.E2E_USER_EMAIL && process.env.E2E_USER_PASSWORD);
export const NEEDS_BACKEND = 'needs a running backend: set E2E_USER_EMAIL / E2E_USER_PASSWORD';

export const getTestCredentials = (): { email: string; password: string } => ({
  email: process.env.E2E_USER_EMAIL ?? '',
  password: process.env.E2E_USER_PASSWORD ?? '',
});

/** Fills and submits the login form on the current page. */
export const submitLogin = async (page: Page, email: string, password: string): Promise<void> => {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
};

export const loginAsTestUser = async (page: Page): Promise<void> => {
  const { email, password } = getTestCredentials();
  await page.goto('/en/login');
  await submitLogin(page, email, password);
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
};
