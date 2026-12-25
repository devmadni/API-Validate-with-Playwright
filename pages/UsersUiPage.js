// Page Object for the User Manager web page: locators and user actions.
class UsersUiPage {
  constructor(page) {
    this.page = page;
    this.nameInput = page.getByLabel('Name', { exact: true });
    this.emailInput = page.getByLabel('Email', { exact: true });
    this.roleInput = page.getByLabel('Role', { exact: true });
    this.addButton = page.getByRole('button', { name: 'Add user' });
    this.saveButton = page.getByRole('button', { name: 'Save changes' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.message = page.getByRole('alert');
    this.status = page.getByRole('status');
  }

  async goto() {
    await this.page.goto('/');
  }

  // The table row that contains this email.
  row(email) {
    return this.page.getByRole('row').filter({ hasText: email });
  }

  async fillForm({ name, email, role }) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.roleInput.fill(role);
  }

  async addUser(user) {
    await this.fillForm(user);
    await this.addButton.click();
  }

  async startEdit(email) {
    await this.row(email).getByRole('button', { name: 'Edit' }).click();
  }

  async editUser(email, changes) {
    await this.startEdit(email);
    await this.fillForm(changes);
    await this.saveButton.click();
  }

  // Deleting asks for confirmation; accept: false presses Cancel in that dialog.
  async deleteUser(email, { accept = true } = {}) {
    this.page.once('dialog', (dialog) => (accept ? dialog.accept() : dialog.dismiss()));
    await this.row(email).getByRole('button', { name: 'Delete' }).click();
  }
}

module.exports = { UsersUiPage };
