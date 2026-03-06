import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import EditShop from '../../../components/shops/EditShop';
import type { Shop } from '../../../api/generated/models';

const mockShop: Shop = {
  id: 1,
  code: 'SHP-001',
  name: 'Old Shop Name',
  owner: 'Old Owner',
  phoneNumber: '1234567890',
  location: 'Old Location',
  discountPrice: 5.0,
  status: 'Active',
};

describe('EditShop Component', () => {
  const onClose = vi.fn();
  const onSuccess = vi.fn();

  it('renders with existing shop data', () => {
    renderWithProviders(
      <EditShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    expect(screen.getByLabelText(/Name/i)).toHaveValue(mockShop.name);
    expect(screen.getByLabelText(/Owner/i)).toHaveValue(mockShop.owner);
    expect(screen.getByLabelText(/Code/i)).toHaveValue(mockShop.code);
    expect(screen.getByLabelText(/Phone Number/i)).toHaveValue(mockShop.phoneNumber);
    expect(screen.getByLabelText(/Location/i)).toHaveValue(mockShop.location);
    expect(screen.getByLabelText(/Discount Price/i)).toHaveValue(mockShop.discountPrice);
  });

  it('validates mandatory fields', async () => {
    renderWithProviders(
      <EditShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    const nameInput = screen.getByLabelText(/Name/i);
    await userEvent.clear(nameInput);

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    await userEvent.click(saveButton);

    expect(screen.getByText(/Name is required/i)).toBeInTheDocument();
  });

  it('calls onSuccess when update is successful', async () => {
    // Note: MSW handle for PUT /api/shops/:id is in handlers.ts
    renderWithProviders(
      <EditShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    const nameInput = screen.getByLabelText(/Name/i);
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'New Shop Name');

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    await userEvent.click(saveButton);

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it('calls onClose when cancel is clicked', async () => {
    renderWithProviders(
      <EditShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await userEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });

  it('handles API errors', async () => {
    const { server } = await import('../../mocks/server');
    const { http, HttpResponse } = await import('msw');

    server.use(
      http.put('*/api/shops/1', () => {
        return new HttpResponse(null, { status: 500, statusText: 'Internal Server Error' });
      })
    );

    renderWithProviders(
      <EditShop open={true} onClose={onClose} onSuccess={onSuccess} shop={mockShop} />
    );

    const saveButton = screen.getByRole('button', { name: /Save Changes/i });
    await userEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText(/Failed to update shop/i)).toBeInTheDocument();
    });
  });
});
