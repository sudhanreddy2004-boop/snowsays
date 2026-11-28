import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Run tests sequentially (not in parallel) so DB transactions don't interfere.
    // Concurrency tests explicitly fire concurrent HTTP requests within a single test.
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
    // Load environment variables for tests.
    env: {
      NODE_ENV: 'test',
    },
    // Longer timeout for concurrency tests (50 parallel requests + DB).
    testTimeout: 60_000,
    hookTimeout: 30_000,
  },
});
