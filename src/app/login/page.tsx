import { Suspense } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { LoginForm } from '@/features/auth';
import { getTranslation } from '@/i18n/server';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Log in' };

/** Public page. Signed-in users are redirected away by proxy.ts (optimistic check). */
const LoginPage = async () => {
  const { t } = await getTranslation('common');
  return (
    <Card className="mx-auto mt-10 w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl font-semibold">{t('auth.title')}</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </CardContent>
    </Card>
  );
};

export default LoginPage;
