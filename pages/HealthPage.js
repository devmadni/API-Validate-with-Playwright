class HealthPage {
  constructor(request) {
    this.request = request;
  }

  check() {
    return this.request.get('/api/health');
  }
}

module.exports = { HealthPage };
