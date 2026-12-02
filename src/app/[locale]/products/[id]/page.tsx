import { Suspense } from 'react';

import Link from 'next/link';
import { notFound } from 'next/navigation';

import { buttonVariants, Skeleton } from '@/components/ui';
import { ProductStatusBadge } from '@/features/product';
import { fetchProductById } from '@/features/product/server';
import { getTranslation } from '@/i18n/server';

import type { Metadata } from 'next';

export const generateMetadata = async ({
  params,
}: PageProps<'/[locale]/products/[id]'>): Promise<Metadata> => {
  const { id } = await params;
  const product = await fetchProductById(id);
  return { title: product?.name ?? 'Product' };
};

/** Pure Server Component read: no client cache needed for a read-only detail view. */
const ProductDetail = async ({ id }: { id: string }) => {
  const product = await fetchProductById(id);
  if (!product) notFound();
  const { t, locale } = await getTranslation('product');

  return (
    <article className="flex flex-col gap-3">
      <h1 className="text-2xl font-semibold">{product.name}</h1>
      <p>
        {t('detail.price')}: ${product.price}
      </p>
      <p className="flex items-center gap-2">
        {t('detail.status')}: <ProductStatusBadge status={product.status} />
      </p>
      <Link
        className={buttonVariants({ variant: 'outline', className: 'w-fit' })}
        href={`/${locale}/products`}
      >
        {t('detail.back')}
      </Link>
    </article>
  );
};

const ProductDetailPage = ({ params }: PageProps<'/[locale]/products/[id]'>) => (
  <Suspense fallback={<Skeleton aria-busy="true" className="h-24 w-full" />}>
    {params.then(({ id }) => (
      <ProductDetail id={id} />
    ))}
  </Suspense>
);

export default ProductDetailPage;
