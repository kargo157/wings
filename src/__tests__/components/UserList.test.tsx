import { screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '../test-utils';
import UserList from '../../components/users/UserList';
import type { User } from '../../api/generated/models';

const sampleUsers: User[] = [
  { id: 1, username: 'jdoe', fullName: 'John Doe', email: 'jdoe@example.com', phone: '+100', role: 'admin', status: 'Active' },
  { id: 2, username: 'asmith', fullName: 'Alice Smith', email: 'asmith@example.com', phone: '+101', role: 'user', status: 'Inactive' },
];

describe('UserList Component', () => {
  it('renders provided users in desktop view', () => {
    // Mock desktop view
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query === '(min-width:600px)', // sm breakpoint is 600px
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    renderWithProviders(<UserList users={sampleUsers} />);

    // DataGrid should show values
    // In our test-utils/setup, DataGrid might be mocked to show a testid="data-grid"
    const grid = screen.getByTestId('data-grid');
    expect(grid).toHaveTextContent(/John Doe/);
    expect(grid).toHaveTextContent(/Alice Smith/);
  });

  it('renders users in mobile view as cards', () => {
    // Mock mobile view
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

    renderWithProviders(<UserList users={sampleUsers} />);

    // Should show cards instead of DataGrid
    expect(screen.queryByTestId('data-grid')).not.toBeInTheDocument();
    expect(screen.getByText(/John Doe/)).toBeInTheDocument();
    expect(screen.getByText(/Alice Smith/)).toBeInTheDocument();
    expect(screen.getByText(/@jdoe/)).toBeInTheDocument();
  });

  it('filters users based on search query', () => {
    // Mobile view for easier DOM inspection of search results
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    renderWithProviders(<UserList users={sampleUsers} />);

    const searchInput = screen.getByPlaceholderText(/Search/i);
    fireEvent.change(searchInput, { target: { value: 'Alice' } });

    expect(screen.getByText(/Alice Smith/)).toBeInTheDocument();
    expect(screen.queryByText(/John Doe/)).not.toBeInTheDocument();
  });

  it('opens add user form when button is clicked', () => {
    renderWithProviders(<UserList users={sampleUsers} />);

    const addButton = screen.getByRole('button', { name: /Add User/i });
    fireEvent.click(addButton);

    expect(screen.getByText(/Add New User/i)).toBeInTheDocument();
  });
});
