import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import AddPoultry from '../../../components/poultryFarms/AddPoultry';

describe('AddPoultry Component', () => {
  const mockOnClose = vi.fn();
  const mockOnSubmit = vi.fn();

  it('renders correctly when open', () => {
    render(
      <AddPoultry
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    expect(screen.getByRole('heading', { name: /Add New Poultry/i })).toBeInTheDocument();
  });

  it('calls onSubmit with form data when submitted', async () => {
    render(
      <AddPoultry
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/^Code/i), { target: { value: 'PF001' } });
    fireEvent.change(screen.getByLabelText(/^Name/i), { target: { value: 'Test Farm' } });
    fireEvent.change(screen.getByLabelText(/^Location/i), { target: { value: 'Test Location' } });
    fireEvent.change(screen.getByLabelText(/^Owner/i), { target: { value: 'Test Owner' } });
    fireEvent.change(screen.getByLabelText(/Point of Contact Name/i), { target: { value: 'POC Name' } });
    fireEvent.change(screen.getByLabelText(/Point of Contact Phone/i), { target: { value: '1234567890' } });

    fireEvent.click(screen.getByRole('button', { name: /Add Poultry/i }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        code: 'PF001',
        name: 'Test Farm',
        location: 'Test Location',
        owner: 'Test Owner',
        pointOfContactName: 'POC Name',
        pointOfContactPhone: '1234567890',
        phone: '',
        status: 'Active',
      });
    });

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('calls onClose when cancel is clicked', () => {
    render(
      <AddPoultry
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(mockOnClose).toHaveBeenCalled();
  });
});
