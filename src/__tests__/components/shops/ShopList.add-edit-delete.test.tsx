import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { test, vi, expect } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import ShopList from '../../../components/shops/ShopList';
import EditShop from '../../../components/shops/EditShop';

test('Add shop via AddShop dialog appears in list', async () => {
  renderWithProviders(<ShopList />);

  // The DataGrid mock renders rows as JSON string inside data-testid="data-grid"
  const addButton = await screen.findByRole('button', { name: /Add Shop/i });
  await userEvent.click(addButton);

  const codeInput = screen.getByLabelText(/Code/i);
  const nameInput = screen.getByLabelText(/Name/i);
  const ownerInput = screen.getByLabelText(/Owner/i);
  const phoneInput = screen.getByLabelText(/Phone Number/i);
  const locationInput = screen.getByLabelText(/Location/i);

  await userEvent.type(codeInput, 'SHP-999');
  await userEvent.type(nameInput, 'Test Add Shop');
  await userEvent.type(ownerInput, 'Tester');
  await userEvent.type(phoneInput, '+11111111');
  await userEvent.type(locationInput, 'Test Lane');

  const submit = screen.getByRole('button', { name: /Add Shop$/i });
  await userEvent.click(submit);

  // New shop should appear in the JSON-stringified mock DataGrid
  await waitFor(() => {
    expect(screen.getByTestId('data-grid')).toHaveTextContent(/Test Add Shop/);
  });
});

test('EditShop module works independently', async () => {
  const shop = {
    id: 1,
    code: 'SHP-001',
    name: 'Main Street Poultry',
    owner: 'Alice',
    discountPrice: 12.5,
    phoneNumber: '+123456789',
    location: '123 Main St',
    status: 'active',
  } as any;

  const onSuccess = vi.fn();

  renderWithProviders(<EditShop open={true} onClose={() => { }} onSuccess={onSuccess} shop={shop} />);

  const nameInput = await screen.findByLabelText(/Name/i);
  await userEvent.clear(nameInput);
  await userEvent.type(nameInput, 'Main Street Poultry Edited');

  const save = screen.getByRole('button', { name: /Save Changes/i });
  await userEvent.click(save);

  // onSuccess should be called after PUT resolves
  await waitFor(() => expect(onSuccess).toHaveBeenCalled());
});

test('Delete shop removes it from the list', async () => {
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

  renderWithProviders(<ShopList />);

  await screen.findByText(/Main Street Poultry/i);

  const deleteButtons = screen.getAllByLabelText(/Delete shop/i);
  await userEvent.click(deleteButtons[0]);

  expect(await screen.findByText(/Are you sure you want to delete the shop/i)).toBeInTheDocument();

  const confirmButton = screen.getByRole('button', { name: /^Delete$/i });
  await userEvent.click(confirmButton);

  await waitFor(() => {
    expect(screen.queryByText(/Main Street Poultry/i)).not.toBeInTheDocument();
  });
});

