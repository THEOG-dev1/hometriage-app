const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { ...devices['iPhone 13'], baseURL: 'http://localhost:8124' },
  // WebKit is the engine behind Safari, though not Safari itself. To run one: npm test -- --project=webkit
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: { command: 'node serve.js', url: 'http://localhost:8124/', reuseExistingServer: !process.env.CI },
});
