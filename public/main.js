const form = document.getElementById('employee-form');
const formTitle = document.getElementById('form-title');
const rows = document.getElementById('employees');
const count = document.getElementById('count');
const empty = document.getElementById('empty');
const message = document.getElementById('message');
const statusBox = document.getElementById('status');
const submitButton = document.getElementById('submit');
const cancelButton = document.getElementById('cancel');

let editingId = null;
let statusTimer;

// Short confirmation that disappears on its own.
function notify(text) {
  statusBox.textContent = text;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => (statusBox.textContent = ''), 3000);
}

function resetForm() {
  editingId = null;
  form.reset();
  message.textContent = '';
  formTitle.textContent = 'New employee';
  submitButton.textContent = 'Add employee';
  cancelButton.hidden = true;
}

function startEdit(employee) {
  editingId = employee.id;
  for (const field of ['name', 'email', 'role']) form.elements[field].value = employee[field];
  message.textContent = '';
  formTitle.textContent = 'Edit employee';
  submitButton.textContent = 'Save changes';
  cancelButton.hidden = false;
  form.elements.name.focus();
}

function button(text, className, label, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = `small ${className}`;
  element.textContent = text;
  element.setAttribute('aria-label', label);
  element.addEventListener('click', onClick);
  return element;
}

// textContent (not innerHTML) keeps employee input from being run as HTML.
function renderRow(employee) {
  const row = document.createElement('tr');
  for (const value of [employee.name, employee.email, employee.role]) {
    row.insertCell().textContent = value;
  }
  row.insertCell().append(
    button('Edit', 'secondary', `Edit ${employee.name}`, () => startEdit(employee)),
    button('Delete', 'danger', `Delete ${employee.name}`, () => removeEmployee(employee))
  );
  return row;
}

// Calls the API and returns true on success; otherwise shows why it failed.
async function send(url, options) {
  message.textContent = '';
  try {
    const response = await fetch(url, options);
    if (response.ok) return true;
    const body = await response.json();
    message.textContent = body.errors ? body.errors.join(', ') : body.error;
  } catch {
    message.textContent = 'Could not reach the server. Please try again.';
  }
  return false;
}

async function loadEmployees() {
  try {
    const response = await fetch('/api/employees');
    const employees = await response.json();
    rows.replaceChildren(...employees.map(renderRow));
    count.textContent = employees.length;
    empty.hidden = employees.length > 0;
  } catch {
    message.textContent = 'Could not load employees. Please refresh the page.';
  }
}

async function removeEmployee(employee) {
  if (!confirm(`Delete ${employee.name}?`)) return;
  if (!(await send(`/api/employees/${employee.id}`, { method: 'DELETE' }))) return loadEmployees();
  if (editingId === employee.id) resetForm();
  await loadEmployees();
  notify('Employee deleted');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = editingId;

  submitButton.disabled = true;
  const saved = await send(id ? `/api/employees/${id}` : '/api/employees', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(form))),
  });
  submitButton.disabled = false;
  if (!saved) return;

  resetForm();
  await loadEmployees();
  notify(id ? 'Changes saved' : 'Employee added');
});

cancelButton.addEventListener('click', resetForm);

loadEmployees();
