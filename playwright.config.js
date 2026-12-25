const { defineConfig } = require('@playwright/test');

const PORT = process.env.PORT || 3100;
const baseURL = `http://localhost:${PORT}`;

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    // Web page tests use the installed Google Chrome; set BROWSER_CHANNEL to use another.
    channel: process.env.BROWSER_CHANNEL || 'chrome',
  },
  // Playwright starts the Express server before the tests and stops it afterwards.
  webServer: {
    command: 'node src/server.js',
    url: `${baseURL}/api/employees`,
    env: { PORT: String(PORT) },
    reuseExistingServer: false,
  },
});
