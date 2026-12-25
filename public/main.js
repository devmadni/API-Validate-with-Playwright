const form = document.getElementById('user-form');
const rows = document.getElementById('users');
const message = document.getElementById('message');
const submitButton = document.getElementById('submit');
const cancelButton = document.getElementById('cancel');

let editingId = null;

function resetForm() {
  editingId = null;
  form.reset();
  submitButton.textContent = 'Add user';
  cancelButton.hidden = true;
}

function startEdit(user) {
  editingId = user.id;
  for (const field of ['name', 'email', 'role']) form.elements[field].value = user[field];
  submitButton.textContent = 'Save changes';
  cancelButton.hidden = false;
}

function button(text, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = text;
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
    button('Edit', () => startEdit(user)),
    button('Delete', () => removeUser(user.id))
  );
  return row;
}

async function loadUsers() {
  const response = await fetch('/api/users');
  const users = await response.json();
  rows.replaceChildren(...users.map(renderRow));
}

async function showError(response) {
  const body = await response.json();
  message.textContent = body.errors ? body.errors.join(', ') : body.error;
}

async function removeUser(id) {
  message.textContent = '';
  const response = await fetch(`/api/users/${id}`, { method: 'DELETE' });
  if (!response.ok) await showError(response);
  if (editingId === id) resetForm();
  await loadUsers();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  message.textContent = '';

  const response = await fetch(editingId ? `/api/users/${editingId}` : '/api/users', {
    method: editingId ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(new FormData(form))),
  });
  if (!response.ok) return showError(response);

  resetForm();
  await loadUsers();
});

cancelButton.addEventListener('click', resetForm);

loadUsers();
