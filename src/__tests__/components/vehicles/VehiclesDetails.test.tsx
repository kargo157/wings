import { screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import VehiclesDetails from '../../../components/vehicles/VehiclesDetails';

describe('VehiclesDetails Component', () => {
  it('renders loading state initially', () => {
    renderWithProviders(<VehiclesDetails />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders vehicle list after successful fetch', async () => {
    renderWithProviders(<VehiclesDetails />);

    // The DataGrid mock in setup renders rows as JSON inside data-testid="data-grid"
    await waitFor(() => {
      const grid = screen.getByTestId('data-grid');
      expect(grid).toHaveTextContent(/AB-123-CD/i);
    });
  });

  it('renders error state on API failure', async () => {
    const { server } = await import('../../mocks/server');
    const { http, HttpResponse } = await import('msw');

    server.use(
      http.get('*/api/vehicles', () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    renderWithProviders(<VehiclesDetails />);

    await waitFor(() => {
      expect(screen.getByText(/Error Loading Vehicles/i)).toBeInTheDocument();
    });
  });
});
