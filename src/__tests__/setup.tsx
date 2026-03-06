import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import '@testing-library/jest-dom';
import { server } from './mocks/server';

// stub MUI DataGrid (CSS + virtualization causes jsdom issues)
vi.mock('@mui/x-data-grid', () => {
  // simple functional placeholder; preserve type exports
  return {
    DataGrid: (props: any) => <div data-testid="data-grid">{JSON.stringify(props.rows)}</div>,
  };
});

// Establish API mocking before all tests.
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }));
// Reset any request handlers that are declared as a part of our tests
// (i.e. for testing one-time error scenarios)
afterEach(() => server.resetHandlers());
// Clean up after the tests are finished.
afterAll(() => server.close());
