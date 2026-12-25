const express = require('express');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Field rules: each returns an error message, or null when the value is valid.
const rules = {
  text: (field, value) =>
    typeof value === 'string' && value.trim() ? null : `${field} must be a non-empty string`,
  email: (field, value) =>
    rules.text(field, value) ||
    (EMAIL_PATTERN.test(value) ? null : `${field} must be a valid email address`),
  positiveNumber: (field, value) =>
    Number.isFinite(value) && value > 0 ? null : `${field} must be a positive number`,
};

// Returns a list of error messages. With partial = true (PATCH), missing fields are allowed.
function validate(schema, body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object'];
  }

  const errors = Object.keys(body)
    .filter((key) => !Object.hasOwn(schema, key))
    .map((key) => `Unknown field: ${key}`);

  for (const [field, rule] of Object.entries(schema)) {
    if (!(field in body)) {
      if (!partial) errors.push(`${field} is required`);
    } else {
      const error = rule(field, body[field]);
      if (error) errors.push(error);
    }
  }

  if (partial && Object.keys(body).length === 0) {
    errors.push('Provide at least one field to update');
  }

  return errors;
}

// Builds Create, Get, Update, Patch and Delete routes for one resource.
// `unique` names a text field that no two items may share.
function crudRouter({ name, schema, unique }) {
  const router = express.Router();

  // In-memory store: data resets every time the server restarts.
  const items = new Map();
  let nextId = 1;

  const isTaken = (data, ignoreId) =>
    Boolean(unique && data[unique]) &&
    [...items.values()].some(
      (item) => item.id !== ignoreId && item[unique].toLowerCase() === data[unique].toLowerCase()
    );

  const duplicate = (res) => res.status(409).json({ error: `${unique} already exists` });

  // Loads the item for any route with :id, or answers 404.
  router.param('id', (req, res, next, id) => {
    const item = items.get(Number(id));
    if (!item) return res.status(404).json({ error: `${name} not found` });
    req.item = item;
    next();
  });

  // CREATE
  router.post('/', (req, res) => {
    const errors = validate(schema, req.body);
    if (errors.length) return res.status(400).json({ errors });
    if (isTaken(req.body)) return duplicate(res);

    const item = { id: nextId++, ...req.body };
    items.set(item.id, item);
    res.status(201).location(`${req.baseUrl}/${item.id}`).json(item);
  });

  // GET all
  router.get('/', (req, res) => {
    res.json([...items.values()]);
  });

  // GET one
  router.get('/:id', (req, res) => {
    res.json(req.item);
  });

  // UPDATE (PUT): replaces the whole item
  router.put('/:id', (req, res) => {
    const errors = validate(schema, req.body);
    if (errors.length) return res.status(400).json({ errors });
    if (isTaken(req.body, req.item.id)) return duplicate(res);

    const item = { id: req.item.id, ...req.body };
    items.set(item.id, item);
    res.json(item);
  });

  // PATCH: changes only the fields sent
  router.patch('/:id', (req, res) => {
    const errors = validate(schema, req.body, { partial: true });
    if (errors.length) return res.status(400).json({ errors });
    if (isTaken(req.body, req.item.id)) return duplicate(res);

    const item = { ...req.item, ...req.body };
    items.set(item.id, item);
    res.json(item);
  });

  // DELETE
  router.delete('/:id', (req, res) => {
    items.delete(req.item.id);
    res.status(204).end();
  });

  return router;
}

module.exports = { crudRouter, rules };
