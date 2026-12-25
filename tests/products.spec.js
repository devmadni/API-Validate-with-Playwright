const { test, expect } = require('./fixtures');

test.describe('Products - success', () => {
  test('POST creates a product', async ({ productsPage }) => {
    const data = productsPage.newData();
    const response = await productsPage.create(data);

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body).toEqual({ id: expect.any(Number), ...data });
    expect(response.headers()['location']).toBe(productsPage.url(body.id));
  });

  test('GET returns the list and one product', async ({ productsPage }) => {
    const product = await productsPage.createValid();

    const list = await productsPage.getAll();
    expect(list.status()).toBe(200);
    expect(await list.json()).toContainEqual(product);

    const one = await productsPage.getById(product.id);
    expect(one.status()).toBe(200);
    expect(await one.json()).toEqual(product);
  });

  test('PUT replaces a product', async ({ productsPage }) => {
    const product = await productsPage.createValid();
    const replacement = { ...productsPage.newData(), price: 999.5 };
    const response = await productsPage.update(product.id, replacement);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ id: product.id, ...replacement });
  });

  test('PATCH changes only the price', async ({ productsPage }) => {
    const product = await productsPage.createValid();
    const response = await productsPage.patch(product.id, { price: 100 });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...product, price: 100 });
  });

  test('DELETE removes a product', async ({ productsPage }) => {
    const product = await productsPage.createValid();

    expect((await productsPage.delete(product.id)).status()).toBe(204);
    expect((await productsPage.getById(product.id)).status()).toBe(404);
  });
});

test.describe('Products - failure', () => {
  for (const price of [0, -5, '100', null]) {
    test(`POST rejects price ${JSON.stringify(price)} with 400`, async ({ productsPage }) => {
      const response = await productsPage.create({ ...productsPage.newData(), price });

      expect(response.status()).toBe(400);
      expect((await response.json()).errors).toEqual(['price must be a positive number']);
    });
  }

  test('POST rejects an empty body with 400', async ({ productsPage }) => {
    const response = await productsPage.create({});

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toEqual([
      'title is required',
      'price is required',
      'category is required',
    ]);
  });

  test('POST rejects a duplicate title with 409', async ({ productsPage }) => {
    const product = await productsPage.createValid();
    const response = await productsPage.create({ ...productsPage.newData(), title: product.title });

    expect(response.status()).toBe(409);
    expect(await response.json()).toEqual({ error: 'title already exists' });
  });

  test('PATCH rejects an unknown field with 400', async ({ productsPage }) => {
    const product = await productsPage.createValid();
    const response = await productsPage.patch(product.id, { colour: 'black' });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toEqual(['Unknown field: colour']);
  });

  const unknownIdCalls = {
    GET: (page) => page.getById(999999),
    PUT: (page) => page.update(999999, page.newData()),
    PATCH: (page) => page.patch(999999, { price: 1 }),
    DELETE: (page) => page.delete(999999),
  };

  for (const [method, call] of Object.entries(unknownIdCalls)) {
    test(`${method} returns 404 for an unknown id`, async ({ productsPage }) => {
      const response = await call(productsPage);

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({ error: 'Product not found' });
    });
  }
});
