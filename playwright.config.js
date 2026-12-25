const { defineConfig } = require('@playwright/test');

const PORT = process.env.PORT || 3100;
const baseURL = `http://localhost:${PORT}`;

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    extraHTTPHeaders: { Accept: 'application/json' },
  },
  // Playwright starts the Express server before the tests and stops it afterwards.
  webServer: {
    command: 'node src/server.js',
    url: `${baseURL}/api/users`,
    env: { PORT: String(PORT) },
    reuseExistingServer: false,
  },
});
