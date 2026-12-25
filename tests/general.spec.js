const { test, expect } = require('@playwright/test');

test('GET /api/health returns ok', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: 'ok' });
});

test('an unknown route returns 404', async ({ request }) => {
  const response = await request.get('/api/unknown');

  expect(response.status()).toBe(404);
  expect(await response.json()).toEqual({ error: 'Route not found' });
});
