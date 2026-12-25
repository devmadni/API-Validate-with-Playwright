const { randomUUID } = require('node:crypto');
const { ResourcePage } = require('./ResourcePage');

class EmployeesPage extends ResourcePage {
  constructor(request) {
    super(request, '/api/employees');
  }

  // A fresh email per call keeps tests independent when they run in parallel.
  newData() {
    return { name: 'Ali Khan', email: `ali.${randomUUID()}@example.com`, role: 'tester' };
  }
}

module.exports = { EmployeesPage };
