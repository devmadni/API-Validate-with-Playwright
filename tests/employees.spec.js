const { test, expect } = require('./fixtures');

test.describe('CREATE - POST /api/employees', () => {
  test('creates an employee', async ({ employeesPage }) => {
    const data = employeesPage.newData();
    const response = await employeesPage.create(data);

    expect(response.status()).toBe(201);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body).toEqual({ id: expect.any(Number), ...data });
    expect(response.headers()['location']).toBe(employeesPage.url(body.id));
  });

  test('rejects missing fields with 400', async ({ employeesPage }) => {
    const response = await employeesPage.create({ name: 'Only Name' });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toEqual(['email is required', 'role is required']);
  });

  test('rejects an invalid email with 400', async ({ employeesPage }) => {
    const response = await employeesPage.create({ ...employeesPage.newData(), email: 'not-an-email' });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toContain('email must be a valid email address');
  });

  test('rejects a duplicate email with 409', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const response = await employeesPage.create({ ...employeesPage.newData(), email: employee.email });

    expect(response.status()).toBe(409);
  });

  test('rejects malformed JSON with 400', async ({ employeesPage }) => {
    const response = await employeesPage.create(Buffer.from('{"name": '), {
      'Content-Type': 'application/json',
    });

    expect(response.status()).toBe(400);
  });
});

test.describe('GET /api/employees', () => {
  test('returns a list containing the created employee', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const response = await employeesPage.getAll();

    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual(employee);
  });

  test('returns one employee by id', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const response = await employeesPage.getById(employee.id);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(employee);
  });

  test('returns 404 for an unknown id', async ({ employeesPage }) => {
    const response = await employeesPage.getById(999999);

    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'Employee not found' });
  });
});

test.describe('UPDATE - PUT /api/employees/:id', () => {
  test('replaces the whole employee', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const replacement = { ...employeesPage.newData(), name: 'Sara Ahmed', role: 'admin' };
    const response = await employeesPage.update(employee.id, replacement);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ id: employee.id, ...replacement });

    const saved = await employeesPage.getById(employee.id);
    expect(await saved.json()).toEqual({ id: employee.id, ...replacement });
  });

  test('rejects a partial body with 400 and keeps the employee unchanged', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const response = await employeesPage.update(employee.id, { name: 'Half' });

    expect(response.status()).toBe(400);

    const saved = await employeesPage.getById(employee.id);
    expect(await saved.json()).toEqual(employee);
  });

  test('returns 404 for an unknown id', async ({ employeesPage }) => {
    const response = await employeesPage.update(999999, employeesPage.newData());

    expect(response.status()).toBe(404);
  });
});

test.describe('PATCH /api/employees/:id', () => {
  test('changes only the field sent', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const response = await employeesPage.patch(employee.id, { role: 'lead' });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...employee, role: 'lead' });

    const saved = await employeesPage.getById(employee.id);
    expect(await saved.json()).toEqual({ ...employee, role: 'lead' });
  });

  test('rejects an empty body with 400', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const response = await employeesPage.patch(employee.id, {});

    expect(response.status()).toBe(400);
  });

  test('does not allow changing the id', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const response = await employeesPage.patch(employee.id, { id: 5000 });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toContain('Unknown field: id');
  });

  test('returns 404 for an unknown id', async ({ employeesPage }) => {
    const response = await employeesPage.patch(999999, { role: 'lead' });

    expect(response.status()).toBe(404);
  });
});

test.describe('DELETE /api/employees/:id', () => {
  test('deletes an employee', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    const response = await employeesPage.delete(employee.id);

    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');

    const after = await employeesPage.getById(employee.id);
    expect(after.status()).toBe(404);
  });

  test('returns 404 when deleting twice', async ({ employeesPage }) => {
    const employee = await employeesPage.createValid();
    await employeesPage.delete(employee.id);
    const response = await employeesPage.delete(employee.id);

    expect(response.status()).toBe(404);
  });
});

test('full flow: create, get, put, patch, delete', async ({ employeesPage }) => {
  let employee;
  const replacement = employeesPage.newData();

  await test.step('create', async () => {
    employee = await employeesPage.createValid();
  });

  await test.step('get', async () => {
    const response = await employeesPage.getById(employee.id);
    expect(await response.json()).toEqual(employee);
  });

  await test.step('update', async () => {
    const response = await employeesPage.update(employee.id, replacement);
    expect(response.status()).toBe(200);
  });

  await test.step('patch', async () => {
    const response = await employeesPage.patch(employee.id, { name: 'Patched' });
    expect(await response.json()).toEqual({ id: employee.id, ...replacement, name: 'Patched' });
  });

  await test.step('delete', async () => {
    expect((await employeesPage.delete(employee.id)).status()).toBe(204);
    expect((await employeesPage.getById(employee.id)).status()).toBe(404);
  });
});
