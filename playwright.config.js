const { defineConfig } = require('@playwright/test');
const { apiBaseUrl } = require('./src/config/env');

module.exports = defineConfig({
  testDir: './tests',
  testMatch: '**/*.api.spec.js',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  timeout: 30_000,
  use: {
    baseURL: apiBaseUrl,
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
    trace: 'off',
  },
  projects: [{ name: 'api' }],
});
