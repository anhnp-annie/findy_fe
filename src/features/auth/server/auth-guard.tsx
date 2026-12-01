import 'server-only';

import { requireUser } from './dal';

import type { ReactNode } from 'react';

/**
 * Server guard for any subtree, independent of folder structure.
 * Reads the session cookie, so render it inside <Suspense>.
 */
export const AuthGuard = async ({ children }: { children: ReactNode }) => {
  await requireUser();
  return children;
};
