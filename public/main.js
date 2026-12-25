const form = document.getElementById('user-form');
const formTitle = document.getElementById('form-title');
const rows = document.getElementById('users');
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
  formTitle.textContent = 'New user';
  submitButton.textContent = 'Add user';
  cancelButton.hidden = true;
}

function startEdit(user) {
  editingId = user.id;
  for (const field of ['name', 'email', 'role']) form.elements[field].value = user[field];
  message.textContent = '';
  formTitle.textContent = 'Edit user';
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

// textContent (not innerHTML) keeps user input from being run as HTML.
function renderRow(user) {
  const row = document.createElement('tr');
  for (const value of [user.name, user.email, user.role]) {
    row.insertCell().textContent = value;
  }
  row.insertCell().append(
    button('Edit', 'secondary', `Edit ${user.name}`, () => startEdit(user)),
    button('Delete', 'danger', `Delete ${user.name}`, () => removeUser(user))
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

async function loadUsers() {
  try {
    const response = await fetch('/api/users');
    const users = await response.json();
    rows.replaceChildren(...users.map(renderRow));
    count.textContent = users.length;
    empty.hidden = users.length > 0;
  } catch {
    message.textContent = 'Could not load users. Please refresh the page.';
  }
}

async function removeUser(user) {
  if (!confirm(`Delete ${user.name}?`)) return;
  if (!(await send(`/api/users/${user.id}`, { method: 'DELETE' }))) return loadUsers();
  if (editingId === user.id) resetForm();
  await loadUsers();
  notify('User deleted');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = editingId;

  submitButton.disabled = true;
  const saved = await send(id ? `/api/users/${id}` : '/api/users', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(form))),
  });
  submitButton.disabled = false;
  if (!saved) return;

  resetForm();
  await loadUsers();
  notify(id ? 'Changes saved' : 'User added');
});

cancelButton.addEventListener('click', resetForm);

loadUsers();
