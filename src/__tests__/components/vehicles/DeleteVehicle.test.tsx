import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import DeleteVehicle from '../../../components/vehicles/DeleteVehicle';

describe('DeleteVehicle Component', () => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();

  it('renders correctly', () => {
    renderWithProviders(
      <DeleteVehicle open={true} vehicleId={1} onClose={onClose} onConfirm={onConfirm} />
    );
    expect(screen.getByText(/Are you sure you want to delete this vehicle/i)).toBeInTheDocument();
  });

  it('calls onConfirm when delete is clicked', async () => {
    renderWithProviders(
      <DeleteVehicle open={true} vehicleId={1} onClose={onClose} onConfirm={onConfirm} />
    );

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    await userEvent.click(deleteButton);

    expect(onConfirm).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when cancel is clicked', async () => {
    renderWithProviders(
      <DeleteVehicle open={true} vehicleId={1} onClose={onClose} onConfirm={onConfirm} />
    );

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await userEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });
});
