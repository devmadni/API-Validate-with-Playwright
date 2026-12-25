const base = require('@playwright/test');
const { EmployeesPage } = require('../pages/EmployeesPage');
const { ProductsPage } = require('../pages/ProductsPage');
const { HealthPage } = require('../pages/HealthPage');
const { EmployeesUiPage } = require('../pages/EmployeesUiPage');

// Gives every test ready-made page objects.
const test = base.test.extend({
  employeesPage: async ({ request }, use) => use(new EmployeesPage(request)),
  productsPage: async ({ request }, use) => use(new ProductsPage(request)),
  healthPage: async ({ request }, use) => use(new HealthPage(request)),
  employeesUiPage: async ({ page }, use) => use(new EmployeesUiPage(page)),
});

module.exports = { test, expect: base.expect };
