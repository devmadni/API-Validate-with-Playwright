# API Validate with Playwright

An Express REST API for users (Create, Get, Update, Patch, Delete), tested with Playwright.

## Run

Requires Node.js 18 or newer.

```powershell
npm install
```

```powershell
npm test
```

```powershell
npm run report
```

```powershell
npm start
```

`npm test` starts the API itself on port 3100. `npm start` serves it on port 3000.
No browser download is needed, because these are API tests.

## Endpoints

| Operation | Method and path | Success | Errors |
|---|---|---|---|
| Create | `POST /api/users` | 201 | 400, 409 |
| Get all | `GET /api/users` | 200 | |
| Get one | `GET /api/users/:id` | 200 | 404 |
| Update | `PUT /api/users/:id` | 200 | 400, 404, 409 |
| Patch | `PATCH /api/users/:id` | 200 | 400, 404, 409 |
| Delete | `DELETE /api/users/:id` | 204 | 404 |

Request body (all three fields are required for POST and PUT, any of them for PATCH):

```json
{ "name": "Ali Khan", "email": "ali@example.com", "role": "tester" }
```

`PUT` replaces the whole item. `PATCH` changes only the fields you send.

Products have the same routes and status codes under `/api/products`. `price` must be a
positive number and `title` must be unique:

```json
{ "title": "Keyboard", "price": 2500, "category": "electronics" }
```

`GET /api/health` returns `{ "status": "ok" }`. Unknown routes return 404.

Data is held in memory, so it resets when the server restarts.

## Files

- `src/app.js`: connects the routes and handles errors
- `src/routes/crud.js`: shared CRUD routes and validation
- `src/routes/users.js`, `products.js`, `health.js`: one file per resource
- `src/server.js`: starts the server
- `tests/users.spec.js`, `products.spec.js`, `general.spec.js`: Playwright API tests
- `playwright.config.js`: test settings and server startup
