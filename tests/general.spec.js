const { test, expect } = require('./fixtures');

test('GET /api/health returns ok', async ({ healthPage }) => {
  const response = await healthPage.check();

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: 'ok' });
});

test('an unknown route returns 404', async ({ request }) => {
  const response = await request.get('/api/unknown');

  expect(response.status()).toBe(404);
  expect(await response.json()).toEqual({ error: 'Route not found' });
});
