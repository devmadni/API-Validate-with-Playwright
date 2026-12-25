# Employee Management System

Basic DevOps pipeline project (CS-4404): Git and GitHub, Docker, Docker Compose, GitHub Actions
and a cloud deployment plan.

![CI/CD Pipeline](https://github.com/devmadni/API-Validate-with-Playwright/actions/workflows/ci-cd.yml/badge.svg?branch=main)

An Express REST API for employees (Create, Get, Update, Patch, Delete), tested with Playwright.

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
The web page tests use your installed Google Chrome. To use Microsoft Edge instead:

```powershell
$env:BROWSER_CHANNEL='msedge'; npm test
```

## Web page

Run `npm start` and open http://localhost:3000 to add, edit and delete employees in the browser.

## Docker

With Docker Desktop running:

```powershell
docker compose up -d --build
```

Open http://localhost:3000. Stop it with:

```powershell
docker compose down
```

## CI/CD

`.github/workflows/ci-cd.yml` runs on every push: it installs dependencies, runs the build check
and the Playwright tests, then builds the Docker image and checks the running container.

## Cloud deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Endpoints

| Operation | Method and path | Success | Errors |
|---|---|---|---|
| Create | `POST /api/employees` | 201 | 400, 409 |
| Get all | `GET /api/employees` | 200 | |
| Get one | `GET /api/employees/:id` | 200 | 404 |
| Update | `PUT /api/employees/:id` | 200 | 400, 404, 409 |
| Patch | `PATCH /api/employees/:id` | 200 | 400, 404, 409 |
| Delete | `DELETE /api/employees/:id` | 204 | 404 |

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
- `src/routes/employees.js`, `products.js`, `health.js`: one file per resource
- `src/server.js`: starts the server
- `tests/employees.spec.js`, `products.spec.js`, `general.spec.js`: Playwright API tests
- `tests/employees-ui.spec.js`: Playwright browser tests
- `public/`: the web page
- `pages/`: page objects
- `tests/fixtures.js`: hands the page objects to each test
- `playwright.config.js`: test settings and server startup

## Page Object Model

Each resource has a class in `pages/` that holds its path, its requests and its test data.
`ResourcePage` has the shared CRUD methods, and `EmployeesPage` and `ProductsPage` extend it.
Tests call methods such as `employeesPage.create(data)` and keep the assertions themselves,
so a changed endpoint only needs a change in one place.

The web page has its own page object, `pages/EmployeesUiPage.js`, which holds the locators and
employee actions (`addEmployee`, `editEmployee`, `deleteEmployee`).
