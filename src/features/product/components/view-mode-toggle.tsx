'use client';

import { useEffect } from 'react';

import { LayoutGridIcon, ListIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui';

import { useProductUiStore } from '../store';

export const ViewModeToggle = () => {
  const { t } = useTranslation(['product']);
  const viewMode = useProductUiStore((state) => state.viewMode);
  const setViewMode = useProductUiStore((state) => state.setViewMode);

  useEffect(() => {
    void useProductUiStore.persist.rehydrate();
  }, []);

  const isGrid = viewMode === 'grid';

  return (
    <Button onClick={() => setViewMode(isGrid ? 'list' : 'grid')} size="sm" variant="outline">
      {isGrid ? <ListIcon /> : <LayoutGridIcon />}
      {isGrid ? t('list.viewList') : t('list.viewGrid')}
    </Button>
  );
};
