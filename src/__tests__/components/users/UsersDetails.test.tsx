import { screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import UsersDetails from '../../../components/users/UsersDetails';

describe('UsersDetails Component', () => {
  it('renders loading state initially', () => {
    // Note: Since MSW handlers are async, initial state is loading
    renderWithProviders(<UsersDetails />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders user list after successful fetch', async () => {
    renderWithProviders(<UsersDetails />);

    // The DataGrid mock in setup renders rows as JSON inside data-testid="data-grid"
    await waitFor(() => {
      const grid = screen.getByTestId('data-grid');
      expect(grid).toHaveTextContent(/Admin User/i);
    });
  });

  it('renders error state on API failure', async () => {
    const { server } = await import('../../mocks/server');
    const { http, HttpResponse } = await import('msw');

    server.use(
      http.get('*/api/users', () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    renderWithProviders(<UsersDetails />);

    await waitFor(() => {
      expect(screen.getByText(/Error Loading Users/i)).toBeInTheDocument();
    });
  });
});
