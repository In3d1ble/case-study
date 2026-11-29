import { defineConfig } from 'vitest/config'
export default defineConfig({
  test: {
    include: ['tests/scenarios/**/*.test.ts'],
    // Writes test-results/<TICKET>-test-steps.md after every run: a plain-language list of what was tested.
    setupFiles: ['tests/support/write-test-steps.ts'],
  },
})
