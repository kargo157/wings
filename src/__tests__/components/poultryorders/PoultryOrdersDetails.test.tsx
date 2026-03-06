import { screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import PoultryOrdersDetails from '../../../components/poultryorders/PoultryOrdersDetails';

describe('PoultryOrdersDetails Component', () => {
  it('renders loading state initially', () => {
    renderWithProviders(<PoultryOrdersDetails />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders data after fetch', async () => {
    renderWithProviders(<PoultryOrdersDetails />);
    await waitFor(() => {
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
    // Since poultry-orders mock returns empty [], check for DataGrid mock
    expect(screen.getByTestId('data-grid')).toBeInTheDocument();
  });
});
