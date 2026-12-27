const { defineConfig, devices } = require('@playwright/test');

const url = `http://localhost:${process.env.PORT ?? 8124}/`;

module.exports = defineConfig({
  testDir: __dirname,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { ...devices['iPhone 13'], baseURL: url },
  // WebKit is the engine behind Safari, though not Safari itself. To run one: npm test -- --project=webkit
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: { command: 'node serve.js', url, reuseExistingServer: !process.env.CI },
});
