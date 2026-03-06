import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import PoultryOrderList from '../../../components/poultryorders/PoultryOrderList';
import type { PoultryOrder } from '../../../api/generated/models';

const mockOrders: PoultryOrder[] = [
  {
    id: 1,
    poultryOrderCode: 'PO-001',
    poultryFarmName: 'Happy Farm',
    birds: 100,
    totalWeight: 200,
  } as any,
];

describe('PoultryOrderList Component', () => {
  it('renders order list in DataGrid (via mock)', async () => {
    renderWithProviders(<PoultryOrderList poultryOrders={mockOrders} />);

    await waitFor(() => {
      expect(screen.getByTestId('data-grid')).toHaveTextContent(/PO-001/i);
      expect(screen.getByTestId('data-grid')).toHaveTextContent(/Happy Farm/i);
    });
  });

  it('opens add order form when add button is clicked', async () => {
    renderWithProviders(<PoultryOrderList poultryOrders={mockOrders} />);

    const addButton = screen.getByRole('button', { name: /Add Poultry Order/i });
    await userEvent.click(addButton);

    expect(screen.getByText(/Add New Poultry Order/i)).toBeInTheDocument();
  });

  it('filters rows based on search query', async () => {
    const manyOrders: PoultryOrder[] = [
      ...mockOrders,
      { id: 2, poultryOrderCode: 'PO-002', poultryFarmName: 'Sad Farm' } as any,
    ];
    renderWithProviders(<PoultryOrderList poultryOrders={manyOrders} />);

    const searchInput = screen.getByPlaceholderText(/Search/i);
    await userEvent.type(searchInput, 'PO-001');

    await waitFor(() => {
      const grid = screen.getByTestId('data-grid');
      expect(grid).toHaveTextContent(/PO-001/);
      expect(grid).not.toHaveTextContent(/PO-002/);
    });
  });
});
