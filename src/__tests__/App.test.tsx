import React from 'react';
import { screen } from '@testing-library/react';
import { renderWithProviders } from './test-utils';
import App from '../App';

test('App renders top-level navigation', async () => {
  renderWithProviders(<App />);
  expect(await screen.findByText(/WINGS/)).toBeInTheDocument();
});
