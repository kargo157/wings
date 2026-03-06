import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import PoultryForm from '../../../components/poultryFarms/PoultryForm';
import type { PoultryFarm } from '../../../api/generated/models';

const mockFarm: PoultryFarm = {
  id: 1,
  code: 'FARM-001',
  name: 'Bird Paradise',
  location: 'Hill Top',
  owner: 'Old MacDonald',
  pointOfContactName: 'Mac',
  pointOfContactPhone: '12345',
  status: 'Active',
};

describe('PoultryForm Component', () => {
  const onClose = vi.fn();
  const onSubmit = vi.fn();

  it('renders prefilled data in edit mode', () => {
    renderWithProviders(
      <PoultryForm open={true} poultry={mockFarm} onClose={onClose} onSubmit={onSubmit} />
    );
    expect(screen.getByDisplayValue(/Bird Paradise/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue(/FARM-001/i)).toBeInTheDocument();
  });

  it('submits form data', async () => {
    renderWithProviders(
      <PoultryForm open={true} poultry={null} onClose={onClose} onSubmit={onSubmit} />
    );

    await userEvent.type(screen.getByLabelText(/^Code/i), 'FARM-999');
    await userEvent.type(screen.getByLabelText(/^Name/i), 'New Farm');
    await userEvent.type(screen.getByLabelText(/^Location/i), 'Far Away');
    await userEvent.type(screen.getByLabelText(/^Owner/i), 'New Owner');
    await userEvent.type(screen.getByLabelText(/Point of Contact Name/i), 'Contact');
    await userEvent.type(screen.getByLabelText(/Point of Contact Phone/i), '55555');

    const submit = screen.getByRole('button', { name: /Add Poultry/i });
    await userEvent.click(submit);

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: 'New Farm', code: 'FARM-999' }));
    expect(onClose).toHaveBeenCalled();
  }, 10000);
});
