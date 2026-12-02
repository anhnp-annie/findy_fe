import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';

import { renderWithProviders, server } from '@/test-utils';

import { LoginForm } from './login-form';

const mockReplace = jest.fn();
const mockRefresh = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, refresh: mockRefresh }),
  useSearchParams: () => new URLSearchParams('next=/en/products/new'),
}));

const user = { id: 'demo-user', name: 'Demo User', email: 'demo@example.com', roles: ['user'] };

const fillAndSubmit = async (email: string, password: string): Promise<void> => {
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
};

describe('LoginForm', () => {
  beforeEach(() => jest.clearAllMocks());

  it('validates on the client before calling the backend', async () => {
    renderWithProviders(<LoginForm />);
    await fillAndSubmit('not-an-email', 'short');
    expect(await screen.findByText('Invalid email address')).toBeInTheDocument();
  });

  it('posts credentials to the backend and returns to ?next', async () => {
    let receivedBody: unknown = null;
    server.use(
      http.post('*/auth/login', async ({ request }) => {
        receivedBody = await request.json();
        return HttpResponse.json({ user });
      }),
    );
    renderWithProviders(<LoginForm />);
    await fillAndSubmit('demo@example.com', 'password123');
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/en/products/new'));
    expect(receivedBody).toEqual({ email: 'demo@example.com', password: 'password123' });
  });

  it('shows the backend error for wrong credentials', async () => {
    server.use(http.post('*/auth/login', () => HttpResponse.json({}, { status: 401 })));
    renderWithProviders(<LoginForm />);
    await fillAndSubmit('demo@example.com', 'password123');
    expect(await screen.findByText('Incorrect email or password')).toBeInTheDocument();
  });
});
