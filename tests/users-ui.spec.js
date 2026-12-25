const { test, expect } = require('./fixtures');

test.describe('User Manager web page', () => {
  test.beforeEach(async ({ usersUiPage }) => {
    await usersUiPage.goto();
  });

  test('adds a user', async ({ usersUiPage, usersPage }) => {
    const user = usersPage.newData();
    await usersUiPage.addUser(user);

    await expect(usersUiPage.row(user.email)).toContainText(user.name);
    await expect(usersUiPage.nameInput).toHaveValue('');
  });

  test('edits a user', async ({ usersUiPage, usersPage }) => {
    const user = usersPage.newData();
    await usersUiPage.addUser(user);
    await usersUiPage.editUser(user.email, { ...user, name: 'Sara Ahmed', role: 'admin' });

    await expect(usersUiPage.row(user.email)).toContainText('Sara Ahmed');
    await expect(usersUiPage.row(user.email)).toContainText('admin');
    await expect(usersUiPage.addButton).toBeVisible();
  });

  test('cancel leaves the user unchanged', async ({ usersUiPage, usersPage }) => {
    const user = usersPage.newData();
    await usersUiPage.addUser(user);
    await usersUiPage.startEdit(user.email);
    await usersUiPage.nameInput.fill('Not saved');
    await usersUiPage.cancelButton.click();

    await expect(usersUiPage.row(user.email)).toContainText(user.name);
    await expect(usersUiPage.nameInput).toHaveValue('');
  });

  test('deletes a user', async ({ usersUiPage, usersPage }) => {
    const user = usersPage.newData();
    await usersUiPage.addUser(user);
    await usersUiPage.deleteUser(user.email);

    await expect(usersUiPage.row(user.email)).toHaveCount(0);
    await expect(usersUiPage.status).toHaveText('User deleted');
  });

  test('keeps the user when delete is not confirmed', async ({ usersUiPage, usersPage }) => {
    const user = usersPage.newData();
    await usersUiPage.addUser(user);
    await usersUiPage.deleteUser(user.email, { accept: false });

    await expect(usersUiPage.row(user.email)).toBeVisible();
  });

  test('shows errors for an empty form', async ({ usersUiPage }) => {
    await usersUiPage.addButton.click();

    await expect(usersUiPage.message).toContainText('name must be a non-empty string');
  });

  test('shows an error for a duplicate email', async ({ usersUiPage, usersPage }) => {
    const user = usersPage.newData();
    await usersUiPage.addUser(user);
    await expect(usersUiPage.row(user.email)).toBeVisible();
    await usersUiPage.addUser(user);

    await expect(usersUiPage.message).toHaveText('email already exists');
    await expect(usersUiPage.row(user.email)).toHaveCount(1);
  });
});
