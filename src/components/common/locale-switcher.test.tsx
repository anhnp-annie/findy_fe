import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useTranslation } from 'react-i18next';

import { LocaleSync } from '@/i18n';
import { renderWithProviders } from '@/test-utils';

import { LocaleSwitcher } from './locale-switcher';

const mockRefresh = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mockRefresh }) }));

const HomeLabel = () => {
  const { t } = useTranslation('common');
  return <p>{t('nav.home')}</p>;
};

const renderSwitcher = () =>
  renderWithProviders(
    <>
      <LocaleSync />
      <LocaleSwitcher />
      <HomeLabel />
    </>,
    { locale: 'en' },
  );

describe('LocaleSwitcher', () => {
  beforeEach(() => {
    mockRefresh.mockClear();
    document.cookie = 'NEXT_LOCALE=; Max-Age=0; Path=/';
  });

  it('marks the current language as pressed', () => {
    renderSwitcher();
    expect(screen.getByRole('button', { name: 'en' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('switches the UI language in place', async () => {
    renderSwitcher();
    await userEvent.click(screen.getByRole('button', { name: 'vi' }));
    expect(await screen.findByText('Trang chủ')).toBeInTheDocument();
  });

  it('persists the choice, updates <html lang> and refreshes Server Components', async () => {
    renderSwitcher();
    await userEvent.click(screen.getByRole('button', { name: 'vi' }));
    await waitFor(() => expect(mockRefresh).toHaveBeenCalledTimes(1));
    expect({ cookie: document.cookie, lang: document.documentElement.lang }).toEqual({
      cookie: expect.stringContaining('NEXT_LOCALE=vi'),
      lang: 'vi',
    });
  });
});
