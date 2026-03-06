import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import VehicleForm from '../../../components/vehicles/VehicleForm';
import type { Vehicle } from '../../../api/generated/models';

const mockVehicle: Vehicle = {
  id: 1,
  registrationNumber: 'ABC-123',
  vehicleType: 'truck',
  make: 'Ford',
  model: 'F-150',
  henCapacity: 200,
  status: 'Active',
};

describe('VehicleForm Component', () => {
  const onClose = vi.fn();
  const onSubmit = vi.fn();

  it('renders prefilled data in edit mode', async () => {
    renderWithProviders(<VehicleForm open={true} initialData={mockVehicle} onClose={onClose} onSubmit={onSubmit} />);
    expect(await screen.findByDisplayValue(/ABC-123/)).toBeInTheDocument();
  });

  it('renders blank form in add mode', () => {
    renderWithProviders(<VehicleForm open={true} initialData={undefined} onClose={onClose} onSubmit={onSubmit} />);
    expect(screen.getByLabelText(/Registration Number/i)).toHaveValue('');
  });

  it('submits form data', async () => {
    renderWithProviders(<VehicleForm open={true} initialData={undefined} onClose={onClose} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/Registration Number/i), 'NEW-999');
    await userEvent.type(screen.getByLabelText(/Make/i), 'Tesla');
    await userEvent.type(screen.getByLabelText(/Model/i), 'Cybertruck');

    const submit = screen.getByRole('button', { name: /Add Vehicle/i });
    await userEvent.click(submit);

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ registrationNumber: 'NEW-999', make: 'Tesla' }));
    expect(onClose).toHaveBeenCalled();
  });
});
