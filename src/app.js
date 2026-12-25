const path = require('node:path');
const express = require('express');
const employeesRouter = require('./routes/employees');
const productsRouter = require('./routes/products');
const healthRouter = require('./routes/health');

function createApp() {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public'))); // web page

  app.use('/api/health', healthRouter);
  app.use('/api/employees', employeesRouter());
  app.use('/api/products', productsRouter());

  // Unknown routes
  app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

  // Errors, such as malformed JSON, are returned as JSON too
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = status === 500 ? 'Internal server error' : err.message;
    res.status(status).json({ error: message });
  });

  return app;
}

module.exports = { createApp };
