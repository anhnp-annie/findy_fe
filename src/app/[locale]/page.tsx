import Link from 'next/link';

import { buttonVariants } from '@/components/ui';
import { getTranslation } from '@/i18n/server';

const HomePage = async () => {
  const { t, locale } = await getTranslation('common');

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-3xl font-semibold">{t('home.title')}</h1>
      <p>{t('home.description')}</p>
      <Link className={buttonVariants({ className: 'w-fit' })} href={`/${locale}/products`}>
        {t('home.cta')}
      </Link>
    </section>
  );
};

export default HomePage;
