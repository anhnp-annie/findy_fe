import { cache } from 'react';

import { redirect } from 'next/navigation';
import 'server-only';

import { getLocale } from '@/i18n/server';

import { LOGIN_PATH } from '../config';
import { getSessionPayload } from './session';
import { findUserById } from './user-repository';

import type { ISessionUser } from '../types';

/**
 * Data Access Layer: the real auth check, close to the data.
 * Use in Server Components, Route Handlers and Server Actions — never trust proxy alone.
 */
export const getSessionUser = cache(async (): Promise<ISessionUser | null> => {
  const session = await getSessionPayload();
  if (!session) return null;
  const user = await findUserById(session.userId);
  return user ? { id: user.id, name: user.name } : null;
});

/** Server Components only (needs the [locale] root param for the redirect). */
export const requireUser = async (): Promise<ISessionUser> => {
  const user = await getSessionUser();
  if (!user) redirect(`/${await getLocale()}${LOGIN_PATH}`);
  return user;
};
