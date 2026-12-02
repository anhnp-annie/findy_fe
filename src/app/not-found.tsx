'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';

import { buttonVariants } from '@/components/ui';

const LocaleNotFound = () => {
  const { t } = useTranslation('common');
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 className="text-xl font-semibold">{t('notFound.title')}</h2>
      <Link className={buttonVariants({ variant: 'outline' })} href="/">
        {t('notFound.back')}
      </Link>
    </div>
  );
};

export default LocaleNotFound;
