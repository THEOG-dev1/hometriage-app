const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  // Chromium at an iPhone's screen size. It is not Safari.
  use: { ...devices['iPhone 13'], browserName: 'chromium', baseURL: 'http://localhost:8124' },
  webServer: { command: 'node serve.js', url: 'http://localhost:8124/', reuseExistingServer: !process.env.CI },
});
