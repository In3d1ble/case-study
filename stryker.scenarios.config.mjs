// Mutation testing using ONLY the tests written from the approved scenarios.
/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  testRunner: 'vitest',
  vitest: { configFile: 'vitest.scenarios.config.ts' },
  mutate: ['src/**/*.ts'],
  reporters: ['clear-text', 'html', 'json', 'progress'],
  htmlReporter: { fileName: 'reports/mutation/scenario-tests.html' },
  jsonReporter: { fileName: 'reports/mutation/scenario-tests.json' },
  tempDirName: '.stryker-tmp',
  // Tier 1 bar from quality.yml. Below it the build fails.
  thresholds: { high: 80, low: 60, break: 80 },
}
