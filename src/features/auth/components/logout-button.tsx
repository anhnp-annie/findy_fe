'use client';

import { useTransition } from 'react';

import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui';

import { logout } from '../actions';

export const LogoutButton = () => {
  const { t, i18n } = useTranslation('common');
  const [isPending, startTransition] = useTransition();

  const handleLogout = (): void => {
    startTransition(async () => {
      await logout(i18n.language);
    });
  };

  return (
    <Button disabled={isPending} onClick={handleLogout} size="sm" variant="outline">
      {t('auth.logout')}
    </Button>
  );
};
