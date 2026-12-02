import Link from 'next/link';
import 'server-only';

import { buttonVariants } from '@/components/ui';
import { getTranslation } from '@/i18n/server';

import { LogoutButton } from '../components/logout-button';
import { LOGIN_PATH } from '../config';
import { getSessionUser } from './session-user';

/** Reads the session: render inside <Suspense>. */
export const UserMenu = async () => {
  const [{ t, locale }, user] = await Promise.all([getTranslation('common'), getSessionUser()]);

  if (!user) {
    return (
      <Link
        className={buttonVariants({ size: 'sm', variant: 'outline' })}
        href={`/${locale}${LOGIN_PATH}`}
      >
        {t('nav.login')}
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span>{t('auth.signedInAs', { name: user.name })}</span>
      <LogoutButton />
    </div>
  );
};
