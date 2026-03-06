import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Custom plugin to handle CSS imports
const cssPlugin = {
  name: 'css-stub',
  resolveId(id: string) {
    if (id.endsWith('.css')) {
      return id;
    }
  },
  load(id: string) {
    if (id.endsWith('.css')) {
      return 'export default {};';
    }
  },
};

export default defineConfig({
  plugins: [react(), cssPlugin as any],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.tsx'],
    // Inline MSW during dependency pre-bundling so Vite resolves its ESM entrypoints
    server: {
      deps: {
        inline: ['msw'],
      },
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
        '**/*.test.{ts,tsx}',
        '**/*.spec.{ts,tsx}',
        '**/mocks/**',
      ],
    },
  },
});
