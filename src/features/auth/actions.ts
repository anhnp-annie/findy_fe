'use server';

import { redirect } from 'next/navigation';

import { DEFAULT_LOCALE, isLocale } from '@/i18n/config';
import { logger } from '@/lib/logger';

import { AFTER_LOGIN_PATH, getSafeRedirectPath, LOGIN_PATH } from './config';
import { loginSchema } from './schemas';
import { createSession, deleteSession } from './server/session';
import { verifyCredentials } from './server/user-repository';

import type { ILoginResult } from './types';

const getSafeLocale = (value: unknown): string =>
  typeof value === 'string' && isLocale(value) ? value : DEFAULT_LOCALE;

/** Server Actions are public endpoints: every argument is untrusted and re-validated here. */
export const login = async (
  input: unknown,
  locale: unknown,
  next: unknown,
): Promise<ILoginResult | undefined> => {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { error: 'auth.invalidInput' };

  const user = await verifyCredentials(parsed.data.email, parsed.data.password);
  if (!user) {
    logger.warn('auth.login.failed');
    return { error: 'auth.invalidCredentials' };
  }

  await createSession(user.id);
  logger.info({ userId: user.id }, 'auth.login.succeeded');
  const safeLocale = getSafeLocale(locale);
  return redirect(getSafeRedirectPath(next, `/${safeLocale}${AFTER_LOGIN_PATH}`));
};

export const logout = async (locale: unknown): Promise<void> => {
  await deleteSession();
  redirect(`/${getSafeLocale(locale)}${LOGIN_PATH}`);
};
