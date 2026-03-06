import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import DeletePoultryOrder from '../../../components/poultryorders/DeletePoultryOrder';
import type { PoultryOrder } from '../../../api/generated/models';

const mockOrder: PoultryOrder = {
  id: 1,
  poultryOrderCode: 'PO-001',
  poultryFarmName: 'Happy Farm',
  poultryFarmId: 1,
  date: '2023-01-01',
  birds: 100,
  totalWeight: 200,
} as any;

describe('DeletePoultryOrder Component', () => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();

  it('renders correctly with order code and farm name', () => {
    renderWithProviders(
      <DeletePoultryOrder open={true} poultryOrder={mockOrder} onClose={onClose} onConfirm={onConfirm} />
    );

    expect(screen.getByText(/PO-001/i)).toBeInTheDocument();
    expect(screen.getByText(/Happy Farm/i)).toBeInTheDocument();
  });

  it('calls onConfirm when delete is clicked', async () => {
    renderWithProviders(
      <DeletePoultryOrder open={true} poultryOrder={mockOrder} onClose={onClose} onConfirm={onConfirm} />
    );

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    await userEvent.click(deleteButton);

    expect(onConfirm).toHaveBeenCalled();
  });

  it('calls onClose when cancel is clicked', async () => {
    renderWithProviders(
      <DeletePoultryOrder open={true} poultryOrder={mockOrder} onClose={onClose} onConfirm={onConfirm} />
    );

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await userEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });
});
