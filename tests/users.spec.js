const { test, expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');

// A fresh email per call keeps tests independent when they run in parallel.
const newUser = () => ({
  name: 'Ali Khan',
  email: `ali.${randomUUID()}@example.com`,
  role: 'tester',
});

async function createUser(request) {
  const response = await request.post('/api/users', { data: newUser() });
  expect(response.status()).toBe(201);
  return response.json();
}

test.describe('CREATE - POST /api/users', () => {
  test('creates a user', async ({ request }) => {
    const data = newUser();
    const response = await request.post('/api/users', { data });

    expect(response.status()).toBe(201);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toEqual({ id: expect.any(Number), ...data });
    expect(response.headers()['location']).toBe(`/api/users/${body.id}`);
  });

  test('rejects missing fields with 400', async ({ request }) => {
    const response = await request.post('/api/users', { data: { name: 'Only Name' } });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toEqual(['email is required', 'role is required']);
  });

  test('rejects an invalid email with 400', async ({ request }) => {
    const response = await request.post('/api/users', {
      data: { ...newUser(), email: 'not-an-email' },
    });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toContain('email must be a valid email address');
  });

  test('rejects a duplicate email with 409', async ({ request }) => {
    const user = await createUser(request);
    const response = await request.post('/api/users', {
      data: { ...newUser(), email: user.email },
    });

    expect(response.status()).toBe(409);
  });

  test('rejects malformed JSON with 400', async ({ request }) => {
    const response = await request.post('/api/users', {
      headers: { 'Content-Type': 'application/json' },
      data: Buffer.from('{"name": '),
    });

    expect(response.status()).toBe(400);
  });
});

test.describe('GET /api/users', () => {
  test('returns a list containing the created user', async ({ request }) => {
    const user = await createUser(request);
    const response = await request.get('/api/users');

    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual(user);
  });

  test('returns one user by id', async ({ request }) => {
    const user = await createUser(request);
    const response = await request.get(`/api/users/${user.id}`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(user);
  });

  test('returns 404 for an unknown id', async ({ request }) => {
    const response = await request.get('/api/users/999999');

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'User not found' });
  });
});

test.describe('UPDATE - PUT /api/users/:id', () => {
  test('replaces the whole user', async ({ request }) => {
    const user = await createUser(request);
    const replacement = { ...newUser(), name: 'Sara Ahmed', role: 'admin' };
    const response = await request.put(`/api/users/${user.id}`, { data: replacement });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ id: user.id, ...replacement });

    const saved = await request.get(`/api/users/${user.id}`);
    expect(await saved.json()).toEqual({ id: user.id, ...replacement });
  });

  test('rejects a partial body with 400 and keeps the user unchanged', async ({ request }) => {
    const user = await createUser(request);
    const response = await request.put(`/api/users/${user.id}`, { data: { name: 'Half' } });

    expect(response.status()).toBe(400);

    const saved = await request.get(`/api/users/${user.id}`);
    expect(await saved.json()).toEqual(user);
  });

  test('returns 404 for an unknown id', async ({ request }) => {
    const response = await request.put('/api/users/999999', { data: newUser() });

    expect(response.status()).toBe(404);
  });
});

test.describe('PATCH /api/users/:id', () => {
  test('changes only the field sent', async ({ request }) => {
    const user = await createUser(request);
    const response = await request.patch(`/api/users/${user.id}`, { data: { role: 'lead' } });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...user, role: 'lead' });

    const saved = await request.get(`/api/users/${user.id}`);
    expect(await saved.json()).toEqual({ ...user, role: 'lead' });
  });

  test('rejects an empty body with 400', async ({ request }) => {
    const user = await createUser(request);
    const response = await request.patch(`/api/users/${user.id}`, { data: {} });

    expect(response.status()).toBe(400);
  });

  test('does not allow changing the id', async ({ request }) => {
    const user = await createUser(request);
    const response = await request.patch(`/api/users/${user.id}`, { data: { id: 5000 } });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toContain('Unknown field: id');
  });

  test('returns 404 for an unknown id', async ({ request }) => {
    const response = await request.patch('/api/users/999999', { data: { role: 'lead' } });

    expect(response.status()).toBe(404);
  });
});

test.describe('DELETE /api/users/:id', () => {
  test('deletes a user', async ({ request }) => {
    const user = await createUser(request);
    const response = await request.delete(`/api/users/${user.id}`);

    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');

    const after = await request.get(`/api/users/${user.id}`);
    expect(after.status()).toBe(404);
  });

  test('returns 404 when deleting twice', async ({ request }) => {
    const user = await createUser(request);
    await request.delete(`/api/users/${user.id}`);
    const response = await request.delete(`/api/users/${user.id}`);

    expect(response.status()).toBe(404);
  });
});

test('full flow: create, get, put, patch, delete', async ({ request }) => {
  let user;
  const replacement = newUser();

  await test.step('create', async () => {
    user = await createUser(request);
  });

  await test.step('get', async () => {
    const response = await request.get(`/api/users/${user.id}`);
    expect(await response.json()).toEqual(user);
  });

  await test.step('update', async () => {
    const response = await request.put(`/api/users/${user.id}`, { data: replacement });
    expect(response.status()).toBe(200);
  });

  await test.step('patch', async () => {
    const response = await request.patch(`/api/users/${user.id}`, { data: { name: 'Patched' } });
    expect(await response.json()).toEqual({ id: user.id, ...replacement, name: 'Patched' });
  });

  await test.step('delete', async () => {
    expect((await request.delete(`/api/users/${user.id}`)).status()).toBe(204);
    expect((await request.get(`/api/users/${user.id}`)).status()).toBe(404);
  });
});
