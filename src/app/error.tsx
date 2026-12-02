'use client';

import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui';

const LocaleError = ({ reset }: { reset: () => void }) => {
  const { t } = useTranslation('common');
  return (
    <div className="flex flex-col items-start gap-3" role="alert">
      <h2 className="text-xl font-semibold">{t('error.title')}</h2>
      <Button onClick={reset} variant="outline">
        {t('error.retry')}
      </Button>
    </div>
  );
};

export default LocaleError;
