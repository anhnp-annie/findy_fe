'use client';

import { useTranslation } from 'react-i18next';

import { Input } from '@/components/ui';

import { useProductFilter } from '../hooks';

export const ProductSearch = () => {
  const { t } = useTranslation(['product']);
  const [{ q }, setFilter] = useProductFilter();

  return (
    <Input
      aria-label={t('list.search')}
      className="w-full md:w-72"
      placeholder={t('list.search')}
      type="search"
      value={q}
      onChange={(event) => {
        void setFilter({ q: event.target.value || null, page: null });
      }}
    />
  );
};
