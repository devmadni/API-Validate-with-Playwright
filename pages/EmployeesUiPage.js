// Page Object for the Employee Management System web page: locators and employee actions.
class EmployeesUiPage {
  constructor(page) {
    this.page = page;
    this.nameInput = page.getByLabel('Name', { exact: true });
    this.emailInput = page.getByLabel('Email', { exact: true });
    this.roleInput = page.getByLabel('Role', { exact: true });
    this.addButton = page.getByRole('button', { name: 'Add employee' });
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

  async addEmployee(employee) {
    await this.fillForm(employee);
    await this.addButton.click();
  }

  async startEdit(email) {
    await this.row(email).getByRole('button', { name: 'Edit' }).click();
  }

  async editEmployee(email, changes) {
    await this.startEdit(email);
    await this.fillForm(changes);
    await this.saveButton.click();
  }

  // Deleting asks for confirmation; accept: false presses Cancel in that dialog.
  async deleteEmployee(email, { accept = true } = {}) {
    this.page.once('dialog', (dialog) => (accept ? dialog.accept() : dialog.dismiss()));
    await this.row(email).getByRole('button', { name: 'Delete' }).click();
  }
}

module.exports = { EmployeesUiPage };
