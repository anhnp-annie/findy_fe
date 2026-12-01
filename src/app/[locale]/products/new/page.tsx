import { Suspense } from 'react';

import { ListSkeleton } from '@/components/common';
import { AuthGuard } from '@/features/auth/server';
import { CreateProductForm } from '@/features/product';
import { getTranslation } from '@/i18n/server';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'New product' };

/** Protected: proxy.ts redirects early, AuthGuard re-checks the session on the server. */
const NewProductPage = async () => {
  const { t } = await getTranslation('product');
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{t('form.title')}</h1>
      <Suspense fallback={<ListSkeleton itemClassName="h-10 max-w-md" rows={3} />}>
        <AuthGuard>
          <CreateProductForm />
        </AuthGuard>
      </Suspense>
    </section>
  );
};

export default NewProductPage;
