import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import DeleteShop from '../../../components/shops/DeleteShop';
import type { Shop } from '../../../api/generated/models';

const mockShop: Shop = {
  id: 1,
  code: 'SHP-001',
  name: 'Trial Shop',
  owner: 'Trial Owner',
  phoneNumber: '1234567890',
  location: 'Trial Location',
  discountPrice: 5.0,
  status: 'Active',
};

describe('DeleteShop Component', () => {
  const onClose = vi.fn();
  const onSuccess = vi.fn();

  it('renders and displays shop name and code', () => {
    renderWithProviders(
      <DeleteShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    expect(screen.getByText(/Are you sure you want to delete the shop "Trial Shop"/i)).toBeInTheDocument();
    expect(screen.getByText(/Code: SHP-001/i)).toBeInTheDocument();
  });

  it('calls onSuccess when delete is successful', async () => {
    renderWithProviders(
      <DeleteShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    await userEvent.click(deleteButton);

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it('calls onClose when cancel is clicked', async () => {
    renderWithProviders(
      <DeleteShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await userEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });

  it('handles API errors', async () => {
    const { server } = await import('../../mocks/server');
    const { http, HttpResponse } = await import('msw');

    server.use(
      http.delete('*/api/shops/1', () => {
        return new HttpResponse(null, { status: 500, statusText: 'Internal Server Error' });
      })
    );

    renderWithProviders(
      <DeleteShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    await userEvent.click(deleteButton);

    await waitFor(() => {
      expect(screen.getByText(/Failed to delete shop/i)).toBeInTheDocument();
    });
  });
});
