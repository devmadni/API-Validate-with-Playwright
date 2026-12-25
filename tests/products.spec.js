const { test, expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');

const newProduct = () => ({
  title: `Keyboard ${randomUUID()}`,
  price: 2500,
  category: 'electronics',
});

async function createProduct(request) {
  const response = await request.post('/api/products', { data: newProduct() });
  expect(response.status()).toBe(201);
  return response.json();
}

test.describe('Products - success', () => {
  test('POST creates a product', async ({ request }) => {
    const data = newProduct();
    const response = await request.post('/api/products', { data });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body).toEqual({ id: expect.any(Number), ...data });
    expect(response.headers()['location']).toBe(`/api/products/${body.id}`);
  });

  test('GET returns the list and one product', async ({ request }) => {
    const product = await createProduct(request);

    const list = await request.get('/api/products');
    expect(list.status()).toBe(200);
    expect(await list.json()).toContainEqual(product);

    const one = await request.get(`/api/products/${product.id}`);
    expect(one.status()).toBe(200);
    expect(await one.json()).toEqual(product);
  });

  test('PUT replaces a product', async ({ request }) => {
    const product = await createProduct(request);
    const replacement = { ...newProduct(), price: 999.5 };
    const response = await request.put(`/api/products/${product.id}`, { data: replacement });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ id: product.id, ...replacement });
  });

  test('PATCH changes only the price', async ({ request }) => {
    const product = await createProduct(request);
    const response = await request.patch(`/api/products/${product.id}`, { data: { price: 100 } });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...product, price: 100 });
  });

  test('DELETE removes a product', async ({ request }) => {
    const product = await createProduct(request);

    expect((await request.delete(`/api/products/${product.id}`)).status()).toBe(204);
    expect((await request.get(`/api/products/${product.id}`)).status()).toBe(404);
  });
});

test.describe('Products - failure', () => {
  for (const price of [0, -5, '100', null]) {
    test(`POST rejects price ${JSON.stringify(price)} with 400`, async ({ request }) => {
      const response = await request.post('/api/products', { data: { ...newProduct(), price } });

      expect(response.status()).toBe(400);
      expect((await response.json()).errors).toEqual(['price must be a positive number']);
    });
  }

  test('POST rejects an empty body with 400', async ({ request }) => {
    const response = await request.post('/api/products', { data: {} });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toEqual([
      'title is required',
      'price is required',
      'category is required',
    ]);
  });

  test('POST rejects a duplicate title with 409', async ({ request }) => {
    const product = await createProduct(request);
    const response = await request.post('/api/products', {
      data: { ...newProduct(), title: product.title },
    });

    expect(response.status()).toBe(409);
    expect(await response.json()).toEqual({ error: 'title already exists' });
  });

  test('PATCH rejects an unknown field with 400', async ({ request }) => {
    const product = await createProduct(request);
    const response = await request.patch(`/api/products/${product.id}`, {
      data: { colour: 'black' },
    });

    expect(response.status()).toBe(400);
    expect((await response.json()).errors).toEqual(['Unknown field: colour']);
  });

  for (const method of ['get', 'put', 'patch', 'delete']) {
    test(`${method.toUpperCase()} returns 404 for an unknown id`, async ({ request }) => {
      const response = await request[method]('/api/products/999999', { data: newProduct() });

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({ error: 'Product not found' });
    });
  }
});
