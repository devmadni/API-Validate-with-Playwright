const { test, expect } = require('./fixtures');

test.describe('Employee Management System web page', () => {
  test.beforeEach(async ({ employeesUiPage }) => {
    await employeesUiPage.goto();
  });

  test('adds an employee', async ({ employeesUiPage, employeesPage }) => {
    const employee = employeesPage.newData();
    await employeesUiPage.addEmployee(employee);

    await expect(employeesUiPage.row(employee.email)).toContainText(employee.name);
    await expect(employeesUiPage.nameInput).toHaveValue('');
  });

  test('edits an employee', async ({ employeesUiPage, employeesPage }) => {
    const employee = employeesPage.newData();
    await employeesUiPage.addEmployee(employee);
    await employeesUiPage.editEmployee(employee.email, { ...employee, name: 'Sara Ahmed', role: 'admin' });

    await expect(employeesUiPage.row(employee.email)).toContainText('Sara Ahmed');
    await expect(employeesUiPage.row(employee.email)).toContainText('admin');
    await expect(employeesUiPage.addButton).toBeVisible();
  });

  test('cancel leaves the employee unchanged', async ({ employeesUiPage, employeesPage }) => {
    const employee = employeesPage.newData();
    await employeesUiPage.addEmployee(employee);
    await employeesUiPage.startEdit(employee.email);
    await employeesUiPage.nameInput.fill('Not saved');
    await employeesUiPage.cancelButton.click();

    await expect(employeesUiPage.row(employee.email)).toContainText(employee.name);
    await expect(employeesUiPage.nameInput).toHaveValue('');
  });

  test('deletes an employee', async ({ employeesUiPage, employeesPage }) => {
    const employee = employeesPage.newData();
    await employeesUiPage.addEmployee(employee);
    await employeesUiPage.deleteEmployee(employee.email);

    await expect(employeesUiPage.row(employee.email)).toHaveCount(0);
    await expect(employeesUiPage.status).toHaveText('Employee deleted');
  });

  test('keeps the employee when delete is not confirmed', async ({ employeesUiPage, employeesPage }) => {
    const employee = employeesPage.newData();
    await employeesUiPage.addEmployee(employee);
    await employeesUiPage.deleteEmployee(employee.email, { accept: false });

    await expect(employeesUiPage.row(employee.email)).toBeVisible();
  });

  test('shows errors for an empty form', async ({ employeesUiPage }) => {
    await employeesUiPage.addButton.click();

    await expect(employeesUiPage.message).toContainText('name must be a non-empty string');
  });

  test('shows an error for a duplicate email', async ({ employeesUiPage, employeesPage }) => {
    const employee = employeesPage.newData();
    await employeesUiPage.addEmployee(employee);
    await expect(employeesUiPage.row(employee.email)).toBeVisible();
    await employeesUiPage.addEmployee(employee);

    await expect(employeesUiPage.message).toHaveText('email already exists');
    await expect(employeesUiPage.row(employee.email)).toHaveCount(1);
  });
});
