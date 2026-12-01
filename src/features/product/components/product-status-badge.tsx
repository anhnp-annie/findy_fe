'use client';

import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui';

import { EProductStatus } from '../types';

export const ProductStatusBadge = ({ status }: { status: EProductStatus }) => {
  const { t } = useTranslation(['product']);
  return (
    <Badge variant={status === EProductStatus.Active ? 'default' : 'secondary'}>
      {t(`status.${status}`)}
    </Badge>
  );
};
