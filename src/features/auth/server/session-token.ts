import { jwtVerify, SignJWT } from 'jose';
import 'server-only';

import { env } from '@/env';

import { SESSION_MAX_AGE_SECONDS } from '../config';

import type { ISessionPayload } from '../types';

const ALGORITHM = 'HS256';

const getSecretKey = (): Uint8Array => new TextEncoder().encode(env.SESSION_SECRET);

/** Pure JWT helpers (no cookies API) so proxy.ts can verify a token too. */
export const encryptSession = async ({ userId }: ISessionPayload): Promise<string> =>
  new SignJWT({ userId })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());

export const decryptSession = async (
  token: string | undefined,
): Promise<ISessionPayload | null> => {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: [ALGORITHM] });
    return typeof payload.userId === 'string' ? { userId: payload.userId } : null;
  } catch {
    return null;
  }
};
