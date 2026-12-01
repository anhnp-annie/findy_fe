import type { ReactNode } from 'react';

/** Route group: shares a centered layout without adding "(auth)" to the URL. */
const AuthLayout = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto mt-10 w-full max-w-sm rounded border p-6">{children}</div>
);

export default AuthLayout;
