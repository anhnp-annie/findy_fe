import { timingSafeEqual } from 'node:crypto';

import 'server-only';

import { env } from '@/env';

interface IUserRecord {
  id: string;
  name: string;
  email: string;
}

const DEMO_USER_ID = 'demo-user';

const getDemoUser = (): IUserRecord | null =>
  env.AUTH_DEMO_EMAIL && env.AUTH_DEMO_PASSWORD
    ? { id: DEMO_USER_ID, name: 'Demo User', email: env.AUTH_DEMO_EMAIL }
    : null;

const isSameSecret = (received: string, expected: string): boolean => {
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return (
    receivedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(receivedBuffer, expectedBuffer)
  );
};

/**
 * Demo user store backed by env vars. Replace with a real lookup
 * (DB + hashed passwords, or an auth provider) — the rest of auth stays the same.
 */
export const verifyCredentials = async (
  email: string,
  password: string,
): Promise<IUserRecord | null> => {
  const user = getDemoUser();
  if (!user || !env.AUTH_DEMO_PASSWORD) return null;
  const isMatch =
    user.email === email.toLowerCase() && isSameSecret(password, env.AUTH_DEMO_PASSWORD);
  return isMatch ? user : null;
};

export const findUserById = async (id: string): Promise<IUserRecord | null> => {
  const user = getDemoUser();
  return user?.id === id ? user : null;
};
