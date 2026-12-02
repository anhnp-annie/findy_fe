'use client';

import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui';

import { useLogoutMutation } from '../hooks';

export const LogoutButton = () => {
  const { t, i18n } = useTranslation('common');
  const { mutate, isPending } = useLogoutMutation(i18n.language);

  return (
    <Button disabled={isPending} onClick={() => mutate()} size="sm" variant="outline">
      {t('auth.logout')}
    </Button>
  );
};
