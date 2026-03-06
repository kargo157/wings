import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import UserForm from '../../../components/users/UserForm';
import type { User } from '../../../api/generated/models';

const mockUser: User = {
  id: 1,
  username: 'jdoe',
  firstName: 'John',
  lastName: 'Doe',
  email: 'jdoe@example.com',
  phone: '+100',
  role: 'admin',
  status: 'Active',
};

describe('UserForm Component', () => {
  const onClose = vi.fn();
  const onSubmit = vi.fn();

  it('renders with existing user data in edit mode', async () => {
    renderWithProviders(
      <UserForm open={true} user={mockUser} onClose={onClose} onSubmit={onSubmit} />
    );

    expect(await screen.findByDisplayValue('jdoe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('John')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Doe')).toBeInTheDocument();
    expect(screen.getByDisplayValue('jdoe@example.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('+100')).toBeInTheDocument();
  });

  it('renders blank form in add mode', async () => {
    renderWithProviders(
      <UserForm open={true} user={null} onClose={onClose} onSubmit={onSubmit} />
    );

    expect(screen.getByLabelText(/Username/i)).toHaveValue('');
    expect(screen.getByLabelText(/Email/i)).toHaveValue('');
  });

  it('submits form with entered data', async () => {
    renderWithProviders(
      <UserForm open={true} user={null} onClose={onClose} onSubmit={onSubmit} />
    );

    await userEvent.type(screen.getByLabelText(/Username/i), 'newuser');
    await userEvent.type(screen.getByLabelText(/First Name/i), 'New');
    await userEvent.type(screen.getByLabelText(/Last Name/i), 'User');
    await userEvent.type(screen.getByLabelText(/Email/i), 'new@example.com');
    await userEvent.type(screen.getByLabelText(/Phone/i), '9999999999');

    const submitButton = screen.getByRole('button', { name: /Add User/i });
    await userEvent.click(submitButton);

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      username: 'newuser',
      firstName: 'New',
      lastName: 'User',
      email: 'new@example.com',
      phone: '9999999999'
    }));
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when cancel is clicked', async () => {
    renderWithProviders(
      <UserForm open={true} user={null} onClose={onClose} onSubmit={onSubmit} />
    );

    const cancelButton = screen.getByRole('button', { name: /Cancel/i });
    await userEvent.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });

  it('shows saving state when isSubmitting is true', () => {
    renderWithProviders(
      <UserForm open={true} user={null} onClose={onClose} onSubmit={onSubmit} isSubmitting={true} />
    );

    expect(screen.getByRole('button', { name: /Saving.../i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Cancel/i })).toBeDisabled();
  });
});
