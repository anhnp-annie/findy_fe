import { LoginForm } from '@/features/auth';
import { getTranslation } from '@/i18n/server';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Log in' };

const LoginPage = async () => {
  const { t } = await getTranslation('common');
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">{t('auth.title')}</h1>
      <LoginForm />
    </>
  );
};

export default LoginPage;
