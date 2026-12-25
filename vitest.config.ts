import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'path';

export default defineConfig({
  plugins: [tsconfigPaths()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    // Make describe/it/expect available without explicit imports.
    globals: true,

    // Set env vars before any module-level code runs.
    // SESSION_SECRET must be present when jwt.ts is first imported
    // (it reads the var at module initialization time).
    env: {
      SESSION_SECRET: 'vitest-test-secret-do-not-use-in-production',
    },

    // Only scan src/ for unit tests — exclude Playwright spec files in playwright/.
    // Run client tests in a simulated browser environment;
    // run everything else in a real Node environment.
    projects: [
      {
        extends: true,
        test: {
          name: 'client',
          include: ['src/client/**/*.test.ts'],
          environment: 'happy-dom',
        },
      },
      {
        extends: true,
        test: {
          name: 'server',
          include: ['src/**/*.test.ts'],
          exclude: ['src/client/**'],
          environment: 'node',
        },
      },
    ],

    // Isolate modules between test files so module-level state
    // (e.g. JWT_SECRET, ENV_FEATURE_FLAGS) doesn't bleed across suites.
    isolate: true,
  },
});
