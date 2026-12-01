import { expect } from '@playwright/test';

import type { Page } from '@playwright/test';

export const getDemoCredentials = (): { email: string; password: string } => {
  const email = process.env.AUTH_DEMO_EMAIL;
  const password = process.env.AUTH_DEMO_PASSWORD;
  if (!email || !password)
    throw new Error('Set AUTH_DEMO_EMAIL and AUTH_DEMO_PASSWORD for e2e tests');
  return { email, password };
};

/** Logs in through the real form from wherever the page currently is (the login page). */
export const submitLogin = async (page: Page, email: string, password: string): Promise<void> => {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
};

export const loginAsDemo = async (page: Page): Promise<void> => {
  const { email, password } = getDemoCredentials();
  await page.goto('/en/login');
  await submitLogin(page, email, password);
  await expect(page.getByRole('button', { name: 'Log out' })).toBeVisible();
};
