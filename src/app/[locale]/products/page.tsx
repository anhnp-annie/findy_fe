import { Suspense } from 'react';

import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import Link from 'next/link';
import { connection } from 'next/server';

import { ListSkeleton } from '@/components/common';
import { buttonVariants } from '@/components/ui';
import {
  loadProductSearchParams,
  ProductList,
  productListOptions,
  ProductSearch,
  ViewModeToggle,
} from '@/features/product';
import { fetchProducts } from '@/features/product/server';
import { getTranslation } from '@/i18n/server';
import { makeQueryClient } from '@/lib';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Products' };

/** Runtime data (searchParams) is read inside <Suspense> so the page shell stays static. */
const ProductsData = async ({
  searchParams,
}: Pick<PageProps<'/[locale]/products'>, 'searchParams'>) => {
  const filter = await loadProductSearchParams(searchParams);
  // dehydrate() stamps Date.now(): mark this subtree as request-time before calling it.
  await connection();
  const queryClient = makeQueryClient();
  // Not awaited: the pending query is dehydrated and streamed to the client.
  // Errors are swallowed here; the client's useSuspenseQuery surfaces them via error.tsx.
  queryClient
    .query({ ...productListOptions(filter), queryFn: async () => fetchProducts(filter) })
    .catch(() => undefined);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductList />
    </HydrationBoundary>
  );
};

const ProductsPage = async ({ searchParams }: PageProps<'/[locale]/products'>) => {
  const { t, locale } = await getTranslation('product');

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t('list.title')}</h1>
        <Link className={buttonVariants()} href={`/${locale}/products/new`}>
          {t('list.create')}
        </Link>
      </div>
      <Suspense fallback={null}>
        <div className="flex flex-wrap items-center gap-3">
          <ProductSearch />
          <ViewModeToggle />
        </div>
      </Suspense>
      <Suspense fallback={<ListSkeleton />}>
        <ProductsData searchParams={searchParams} />
      </Suspense>
    </section>
  );
};

export default ProductsPage;
