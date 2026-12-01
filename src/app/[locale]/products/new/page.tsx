import { CreateProductForm } from '@/features/product';
import { getTranslation } from '@/i18n/server';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'New product' };

const NewProductPage = async () => {
  const { t } = await getTranslation('product');
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{t('form.title')}</h1>
      <CreateProductForm />
    </section>
  );
};

export default NewProductPage;
