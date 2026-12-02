'use client';

import { Button } from '@/components/ui';
import { LOCALES, useLocale } from '@/i18n';

/** Switches language in place (no URL change); LocaleSync persists it and refreshes the server UI. */
export const LocaleSwitcher = () => {
  const { locale, changeLocale, isChanging } = useLocale();

  return (
    <div aria-label="Language" className="flex gap-1" role="group">
      {LOCALES.map((option) => (
        <Button
          key={option}
          aria-pressed={option === locale}
          className="uppercase"
          disabled={isChanging}
          onClick={() => changeLocale(option)}
          size="sm"
          variant={option === locale ? 'secondary' : 'ghost'}
        >
          {option}
        </Button>
      ))}
    </div>
  );
};
