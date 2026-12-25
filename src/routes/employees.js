const { crudRouter, rules } = require('./crud');

module.exports = () =>
  crudRouter({
    name: 'Employee',
    schema: { name: rules.text, email: rules.email, role: rules.text },
    unique: 'email',
  });
