const { crudRouter, rules } = require('./crud');

module.exports = () =>
  crudRouter({
    name: 'Product',
    schema: { title: rules.text, price: rules.positiveNumber, category: rules.text },
    unique: 'title',
  });
