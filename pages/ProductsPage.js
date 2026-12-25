const { randomUUID } = require('node:crypto');
const { ResourcePage } = require('./ResourcePage');

class ProductsPage extends ResourcePage {
  constructor(request) {
    super(request, '/api/products');
  }

  newData() {
    return { title: `Keyboard ${randomUUID()}`, price: 2500, category: 'electronics' };
  }
}

module.exports = { ProductsPage };
