import { cookies } from 'next/headers';
import 'server-only';

import { env } from '@/env';

import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from '../config';
import { decryptSession, encryptSession } from './session-token';

import type { ISessionPayload } from '../types';

export const createSession = async (userId: string): Promise<void> => {
  const token = await encryptSession({ userId });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
};

export const deleteSession = async (): Promise<void> => {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
};

/** Reads the request cookie: call inside <Suspense> in Server Components. */
export const getSessionPayload = async (): Promise<ISessionPayload | null> => {
  const cookieStore = await cookies();
  return decryptSession(cookieStore.get(SESSION_COOKIE)?.value);
};
