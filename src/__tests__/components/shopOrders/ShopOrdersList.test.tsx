import { screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import ShopOrdersList from '../../../components/shopOrders/ShopOrdersList';

describe('ShopOrdersList Component', () => {
  it('renders loading state initially', () => {
    renderWithProviders(<ShopOrdersList />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders shop orders in desktop view after loading', async () => {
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

    renderWithProviders(<ShopOrdersList />);

    // Grid mock should show data from MSW
    const grid = await screen.findByTestId('data-grid');
    expect(grid).toHaveTextContent(/ORD-1001/i);
    expect(grid).toHaveTextContent(/Main Street Poultry/i);
  });

  it('renders shop orders in mobile view as cards', async () => {
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: true, // mobile
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    renderWithProviders(<ShopOrdersList />);

    expect(await screen.findByText(/ORD-1001/i)).toBeInTheDocument();
    expect(screen.getByText(/Main Street Poultry/i)).toBeInTheDocument();
    expect(screen.queryByTestId('data-grid')).not.toBeInTheDocument();
  });

  it('filters shop orders based on search query', async () => {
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

    renderWithProviders(<ShopOrdersList />);

    await screen.findByText(/ORD-1001/i);

    const searchInput = screen.getByPlaceholderText(/Search/i);
    fireEvent.change(searchInput, { target: { value: 'Main Street' } });

    expect(screen.getByText(/ORD-1001/i)).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'NonExistent' } });
    expect(screen.queryByText(/ORD-1001/i)).not.toBeInTheDocument();
  });

  it('opens add order form when button is clicked', async () => {
    renderWithProviders(<ShopOrdersList />);

    const addButton = await screen.findByRole('button', { name: /Add Shop Order/i });
    fireEvent.click(addButton);

    expect(screen.getByRole('heading', { name: /Add Shop Order/i })).toBeInTheDocument();
  });

  it('opens delete confirmation when delete is clicked', async () => {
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

    renderWithProviders(<ShopOrdersList />);

    const deleteButton = await screen.findByLabelText(/Delete order/i);
    fireEvent.click(deleteButton);

    expect(await screen.findByText(/Are you sure you want to delete this order/i)).toBeInTheDocument();
  });

  it('renders error state if API fails', async () => {
    const { server } = await import('../../mocks/server');
    const { http, HttpResponse } = await import('msw');
    server.use(
      http.get('*/api/orders', () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    renderWithProviders(<ShopOrdersList />);

    expect(await screen.findByText(/Error loading orders/i)).toBeInTheDocument();
  });
});
