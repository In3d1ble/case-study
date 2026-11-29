// Mutation testing using ONLY the tests the coding agent wrote for its own code.
/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  testRunner: 'vitest',
  vitest: { configFile: 'vitest.agent.config.ts' },
  mutate: ['src/**/*.ts'],
  reporters: ['clear-text', 'html', 'json', 'progress'],
  htmlReporter: { fileName: 'reports/mutation/agent-tests.html' },
  jsonReporter: { fileName: 'reports/mutation/agent-tests.json' },
  tempDirName: '.stryker-tmp',
  thresholds: { high: 80, low: 60, break: null },
}
