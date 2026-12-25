const { test, expect } = require('./fixtures');

test.describe('CREATE - POST /api/users', () => {
  test('creates a user', async ({ usersPage }) => {
    const data = usersPage.newData();
    const response = await usersPage.create(data);

    expect(response.status()).toBe(201);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toEqual({ id: expect.any(Number), ...data });
    expect(response.headers()['location']).toBe(usersPage.url(body.id));
  });

  test('rejects missing fields with 400', async ({ usersPage }) => {
    const response = await usersPage.create({ name: 'Only Name' });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toEqual(['email is required', 'role is required']);
  });

  test('rejects an invalid email with 400', async ({ usersPage }) => {
    const response = await usersPage.create({ ...usersPage.newData(), email: 'not-an-email' });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toContain('email must be a valid email address');
  });

  test('rejects a duplicate email with 409', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const response = await usersPage.create({ ...usersPage.newData(), email: user.email });

    expect(response.status()).toBe(409);
  });

  test('rejects malformed JSON with 400', async ({ usersPage }) => {
    const response = await usersPage.create(Buffer.from('{"name": '), {
      'Content-Type': 'application/json',
    });

    expect(response.status()).toBe(400);
  });
});

test.describe('GET /api/users', () => {
  test('returns a list containing the created user', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const response = await usersPage.getAll();

    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual(user);
  });

  test('returns one user by id', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const response = await usersPage.getById(user.id);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(user);
  });

  test('returns 404 for an unknown id', async ({ usersPage }) => {
    const response = await usersPage.getById(999999);

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'User not found' });
  });
});

test.describe('UPDATE - PUT /api/users/:id', () => {
  test('replaces the whole user', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const replacement = { ...usersPage.newData(), name: 'Sara Ahmed', role: 'admin' };
    const response = await usersPage.update(user.id, replacement);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ id: user.id, ...replacement });

    const saved = await usersPage.getById(user.id);
    expect(await saved.json()).toEqual({ id: user.id, ...replacement });
  });

  test('rejects a partial body with 400 and keeps the user unchanged', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const response = await usersPage.update(user.id, { name: 'Half' });

    expect(response.status()).toBe(400);

    const saved = await usersPage.getById(user.id);
    expect(await saved.json()).toEqual(user);
  });

  test('returns 404 for an unknown id', async ({ usersPage }) => {
    const response = await usersPage.update(999999, usersPage.newData());

    expect(response.status()).toBe(404);
  });
});

test.describe('PATCH /api/users/:id', () => {
  test('changes only the field sent', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const response = await usersPage.patch(user.id, { role: 'lead' });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...user, role: 'lead' });

    const saved = await usersPage.getById(user.id);
    expect(await saved.json()).toEqual({ ...user, role: 'lead' });
  });

  test('rejects an empty body with 400', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const response = await usersPage.patch(user.id, {});

    expect(response.status()).toBe(400);
  });

  test('does not allow changing the id', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const response = await usersPage.patch(user.id, { id: 5000 });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toContain('Unknown field: id');
  });

  test('returns 404 for an unknown id', async ({ usersPage }) => {
    const response = await usersPage.patch(999999, { role: 'lead' });

    expect(response.status()).toBe(404);
  });
});

test.describe('DELETE /api/users/:id', () => {
  test('deletes a user', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    const response = await usersPage.delete(user.id);

    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');

    const after = await usersPage.getById(user.id);
    expect(after.status()).toBe(404);
  });

  test('returns 404 when deleting twice', async ({ usersPage }) => {
    const user = await usersPage.createValid();
    await usersPage.delete(user.id);
    const response = await usersPage.delete(user.id);

    expect(response.status()).toBe(404);
  });
});

test('full flow: create, get, put, patch, delete', async ({ usersPage }) => {
  let user;
  const replacement = usersPage.newData();

  await test.step('create', async () => {
    user = await usersPage.createValid();
  });

  await test.step('get', async () => {
    const response = await usersPage.getById(user.id);
    expect(await response.json()).toEqual(user);
  });

  await test.step('update', async () => {
    const response = await usersPage.update(user.id, replacement);
    expect(response.status()).toBe(200);
  });

  await test.step('patch', async () => {
    const response = await usersPage.patch(user.id, { name: 'Patched' });
    expect(await response.json()).toEqual({ id: user.id, ...replacement, name: 'Patched' });
  });

  await test.step('delete', async () => {
    expect((await usersPage.delete(user.id)).status()).toBe(204);
    expect((await usersPage.getById(user.id)).status()).toBe(404);
  });
});
