'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';

import { Button, Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui';

import { useProductFilter, useProductsQuery } from '../hooks';
import { useProductUiStore } from '../store';
import { ProductStatusBadge } from './product-status-badge';

export const ProductList = () => {
  const { t, i18n } = useTranslation(['product']);
  const { data, isFetching } = useProductsQuery();
  const [{ page }, setFilter] = useProductFilter();
  const viewMode = useProductUiStore((state) => state.viewMode);

  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  const handleChangePage = (nextPage: number): void => {
    void setFilter({ page: nextPage });
  };

  if (data.items.length === 0) return <p className="text-muted-foreground">{t('list.empty')}</p>;

  return (
    <div aria-busy={isFetching} className="flex flex-col gap-4">
      <ul
        className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3'
            : 'flex flex-col gap-2'
        }
      >
        {data.items.map((product) => (
          <li key={product.id}>
            <Card size="sm">
              <CardHeader>
                <CardTitle>
                  <Link
                    className="hover:underline"
                    href={`/${i18n.language}/products/${product.id}`}
                  >
                    {product.name}
                  </Link>
                </CardTitle>
                <CardDescription>${product.price}</CardDescription>
                <CardAction>
                  <ProductStatusBadge status={product.status} />
                </CardAction>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ul>
      <nav className="flex items-center gap-3 text-sm">
        <Button
          disabled={!hasPrevious}
          onClick={() => handleChangePage(page - 1)}
          size="sm"
          variant="outline"
        >
          {t('list.previous')}
        </Button>
        <span>{t('list.page', { page, total: totalPages })}</span>
        <Button
          disabled={!hasNext}
          onClick={() => handleChangePage(page + 1)}
          size="sm"
          variant="outline"
        >
          {t('list.next')}
        </Button>
      </nav>
    </div>
  );
};
