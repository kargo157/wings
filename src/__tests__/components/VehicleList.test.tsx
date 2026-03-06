import { screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '../test-utils';
import VehicleList from '../../components/vehicles/VehicleList';
import type { Vehicle } from '../../api/generated/models';

const sampleVehicles: Vehicle[] = [
  { id: 1, registrationNumber: 'ABC-123', vehicleType: 'truck', make: 'Ford', model: 'F-150', henCapacity: 200, status: 'Active' },
  { id: 2, registrationNumber: 'XYZ-987', vehicleType: 'van', make: 'Mercedes', model: 'Sprinter', henCapacity: 120, status: 'Maintenance' },
];

describe('VehicleList Component', () => {
  const onAddVehicle = vi.fn();
  const onEditVehicle = vi.fn();
  const onDeleteVehicle = vi.fn();

  it('renders provided vehicles in desktop view', () => {
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(min-width:600px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    renderWithProviders(
      <VehicleList
        vehicles={sampleVehicles}
        onAddVehicle={onAddVehicle}
        onEditVehicle={onEditVehicle}
        onDeleteVehicle={onDeleteVehicle}
      />
    );

    const grid = screen.getByTestId('data-grid');
    expect(grid).toHaveTextContent(/ABC-123/);
    expect(grid).toHaveTextContent(/XYZ-987/);
  });

  it('renders vehicles in mobile view as cards', () => {
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: true, // matches mobile
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    renderWithProviders(
      <VehicleList
        vehicles={sampleVehicles}
        onAddVehicle={onAddVehicle}
        onEditVehicle={onEditVehicle}
        onDeleteVehicle={onDeleteVehicle}
      />
    );

    expect(screen.queryByTestId('data-grid')).not.toBeInTheDocument();
    expect(screen.getByText('ABC-123')).toBeInTheDocument();
    expect(screen.getByText('XYZ-987')).toBeInTheDocument();
  });

  it('filters vehicles based on search query', () => {
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    renderWithProviders(
      <VehicleList
        vehicles={sampleVehicles}
        onAddVehicle={onAddVehicle}
        onEditVehicle={onEditVehicle}
        onDeleteVehicle={onDeleteVehicle}
      />
    );

    const searchInput = screen.getByPlaceholderText(/Search/i);
    fireEvent.change(searchInput, { target: { value: 'ABC' } });

    expect(screen.getByText('ABC-123')).toBeInTheDocument();
    expect(screen.queryByText('XYZ-987')).not.toBeInTheDocument();
  });

  it('opens add vehicle form when button is clicked', () => {
    renderWithProviders(
      <VehicleList
        vehicles={sampleVehicles}
        onAddVehicle={onAddVehicle}
        onEditVehicle={onEditVehicle}
        onDeleteVehicle={onDeleteVehicle}
      />
    );

    const addButton = screen.getByRole('button', { name: /Add Vehicle/i });
    fireEvent.click(addButton);

    expect(screen.getByRole('heading', { name: 'Add Vehicle' })).toBeInTheDocument();
  });
});
