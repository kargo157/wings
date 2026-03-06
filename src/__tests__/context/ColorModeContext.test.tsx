import React from 'react';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import { useColorMode } from '../../context/ColorModeContext';
import { useTheme, Button } from '@mui/material';

function Probe() {
  const { toggleColorMode } = useColorMode();
  const theme = useTheme();
  return (
    <div>
      <div>Mode: {theme.palette.mode}</div>
      <Button onClick={toggleColorMode}>Toggle</Button>
    </div>
  );
}

test('ColorModeProvider toggles theme mode', async () => {
  renderWithProviders(<Probe />);
  expect(screen.getByText(/Mode:/)).toHaveTextContent('Mode: dark');
  await userEvent.click(screen.getByRole('button', { name: /toggle/i }));
  expect(screen.getByText(/Mode:/)).toHaveTextContent('Mode: light');
});
