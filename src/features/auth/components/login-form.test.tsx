import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProviders } from '@/test-utils';

import { LoginForm } from './login-form';

import type { ILoginResult } from '../types';

const mockLogin = jest.fn<Promise<ILoginResult | undefined>, unknown[]>();
jest.mock('../actions', () => ({
  login: (...args: unknown[]) => mockLogin(...args),
}));
jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('next=/en/products/new'),
}));

const fillAndSubmit = async (email: string, password: string): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
};

describe('LoginForm', () => {
  beforeEach(() => mockLogin.mockReset());

  it('validates on the client before calling the server', async () => {
    renderWithProviders(<LoginForm />);
    await fillAndSubmit('not-an-email', 'short');
    expect(await screen.findByText('Invalid email address')).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('sends credentials, locale and ?next to the login action', async () => {
    mockLogin.mockResolvedValue(undefined);
    renderWithProviders(<LoginForm />, { locale: 'en' });
    await fillAndSubmit('demo@example.com', 'password123');
    expect(mockLogin).toHaveBeenCalledWith(
      { email: 'demo@example.com', password: 'password123' },
      'en',
      '/en/products/new',
    );
  });

  it('shows the server error for wrong credentials', async () => {
    mockLogin.mockResolvedValue({ error: 'auth.invalidCredentials' });
    renderWithProviders(<LoginForm />);
    await fillAndSubmit('demo@example.com', 'password123');
    expect(await screen.findByText('Incorrect email or password')).toBeInTheDocument();
  });
});
