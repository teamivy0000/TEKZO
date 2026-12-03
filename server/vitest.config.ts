import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Tests run entirely against in-memory repositories. Firebase is never contacted.
    env: { NODE_ENV: 'test', LOG_LEVEL: 'silent' },
  },
});
