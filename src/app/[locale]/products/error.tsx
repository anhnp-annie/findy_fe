'use client';

import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui';

const ProductsError = ({ reset }: { reset: () => void }) => {
  const { t } = useTranslation('common');
  return (
    <div className="flex flex-col items-start gap-3" role="alert">
      <p>{t('error.title')}</p>
      <Button onClick={reset} variant="outline">
        {t('error.retry')}
      </Button>
    </div>
  );
};

export default ProductsError;
