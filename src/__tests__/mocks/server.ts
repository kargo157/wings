// Use the public MSW node entry — Vite/Vitest will resolve this when inlined.
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
