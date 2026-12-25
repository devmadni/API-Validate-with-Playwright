// Base page object: the requests every CRUD resource supports.
// Methods return the raw response, so tests decide what to assert.
class ResourcePage {
  constructor(request, path) {
    this.request = request;
    this.path = path;
  }

  url(id) {
    return `${this.path}/${id}`;
  }

  create(data, headers) {
    return this.request.post(this.path, { data, headers });
  }

  getAll() {
    return this.request.get(this.path);
  }

  getById(id) {
    return this.request.get(this.url(id));
  }

  update(id, data) {
    return this.request.put(this.url(id), { data });
  }

  patch(id, data) {
    return this.request.patch(this.url(id), { data });
  }

  delete(id) {
    return this.request.delete(this.url(id));
  }

  // Test setup helper: creates a valid item and returns its JSON body.
  async createValid() {
    const response = await this.create(this.newData());
    if (response.status() !== 201) {
      throw new Error(`Setup failed: POST ${this.path} returned ${response.status()}`);
    }
    return response.json();
  }
}

module.exports = { ResourcePage };
