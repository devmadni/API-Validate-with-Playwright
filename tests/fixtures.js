const base = require('@playwright/test');
const { UsersPage } = require('../pages/UsersPage');
const { ProductsPage } = require('../pages/ProductsPage');
const { HealthPage } = require('../pages/HealthPage');
const { UsersUiPage } = require('../pages/UsersUiPage');

// Gives every test ready-made page objects.
const test = base.test.extend({
  usersPage: async ({ request }, use) => use(new UsersPage(request)),
  productsPage: async ({ request }, use) => use(new ProductsPage(request)),
  healthPage: async ({ request }, use) => use(new HealthPage(request)),
  usersUiPage: async ({ page }, use) => use(new UsersUiPage(page)),
});

module.exports = { test, expect: base.expect };
