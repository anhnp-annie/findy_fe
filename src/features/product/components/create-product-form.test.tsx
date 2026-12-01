import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProviders } from '@/test-utils';

import { CreateProductForm } from './create-product-form';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));

describe('CreateProductForm', () => {
  beforeEach(() => mockPush.mockClear());

  it('shows translated validation errors for invalid input', async () => {
    renderWithProviders(<CreateProductForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('At least 2 characters')).toBeInTheDocument();
    expect(screen.getByText('Must be greater than 0')).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('navigates to the created product on success', async () => {
    renderWithProviders(<CreateProductForm />, { locale: 'en' });
    await userEvent.type(screen.getByLabelText('Product name'), 'Coffee');
    await userEvent.clear(screen.getByLabelText('Price'));
    await userEvent.type(screen.getByLabelText('Price'), '12');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('button', { name: 'Save' });
    expect(mockPush).toHaveBeenCalledWith('/en/products/p-1');
  });
});
