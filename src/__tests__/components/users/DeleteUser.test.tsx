import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import DeleteUser from '../../../components/users/DeleteUser';
import type { User } from '../../../api/generated/models';

const mockUser: User = {
  id: 1,
  username: 'testuser',
  fullName: 'Test User',
  email: 'test@example.com',
};

describe('DeleteUser Component', () => {
  const onClose = vi.fn();
  const onConfirm = vi.fn();

  it('renders correctly with user name', () => {
    renderWithProviders(
      <DeleteUser open={true} user={mockUser} onClose={onClose} onConfirm={onConfirm} />
    );

    expect(screen.getByText(/Are you sure you want to delete user Test User/i)).toBeInTheDocument();
  });

  it('calls onConfirm when delete is clicked', async () => {
    renderWithProviders(
      <DeleteUser open={true} user={mockUser} onClose={onClose} onConfirm={onConfirm} />
    );

    const deleteButton = screen.getByRole('button', { name: /Delete/i });
    await userEvent.click(deleteButton);

    expect(onConfirm).toHaveBeenCalled();
  });

  it('calls onClose when cancel is clicked', async () => {
    renderWithProviders(
      <DeleteUser open={true} user={mockUser} onClose={onClose} onConfirm={onConfirm} />
    );

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await userEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });

  it('renders nothing when user is null', () => {
    const { container } = renderWithProviders(
      <DeleteUser open={true} user={null} onClose={onClose} onConfirm={onConfirm} />
    );
    expect(container.firstChild).toBeNull();
  });
});
