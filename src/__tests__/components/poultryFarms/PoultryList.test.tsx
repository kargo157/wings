import { screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import PoultryList from '../../../components/poultryFarms/PoultryList';

describe('PoultryList Component', () => {
  it('renders loading state initially', () => {
    renderWithProviders(<PoultryList />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders poultry farms in desktop view after loading', async () => {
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

    renderWithProviders(<PoultryList />);

    // Grid mock should show data from MSW
    const grid = await screen.findByTestId('data-grid');
    expect(grid).toHaveTextContent(/Happy Farm/i);
  });

  it('renders poultry farms in mobile view as cards', async () => {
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

    renderWithProviders(<PoultryList />);

    expect(await screen.findByText(/Happy Farm/i)).toBeInTheDocument();
    expect(screen.queryByTestId('data-grid')).not.toBeInTheDocument();
  });

  it('filters poultry farms based on search query', async () => {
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

    renderWithProviders(<PoultryList />);

    await screen.findByText(/Happy Farm/i);

    const searchInput = screen.getByPlaceholderText(/Search/i);
    fireEvent.change(searchInput, { target: { value: 'Happy' } });

    expect(screen.getByText(/Happy Farm/i)).toBeInTheDocument();
  });

  it('opens add poultry form when button is clicked', async () => {
    renderWithProviders(<PoultryList />);

    const addButton = await screen.findByRole('button', { name: /Add Poultry/i });
    fireEvent.click(addButton);

    expect(screen.getByRole('heading', { name: /Add New Poultry/i })).toBeInTheDocument();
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

    renderWithProviders(<PoultryList />);

    const deleteButton = await screen.findByLabelText(/Delete poultry/i);
    fireEvent.click(deleteButton);

    expect(await screen.findByText(/Are you sure you want to delete the poultry/i)).toBeInTheDocument();
  });

  it('renders error state if API fails', async () => {
    const { server } = await import('../../mocks/server');
    const { http, HttpResponse } = await import('msw');
    server.use(
      http.get('*/api/poultry-farms', () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    renderWithProviders(<PoultryList />);

    expect(await screen.findByText(/Error loading poultry farms/i)).toBeInTheDocument();
  });
});
