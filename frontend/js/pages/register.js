import { register, redirectIfLoggedIn } from '../auth.js';
import { setLoading } from '../ui.js';

redirectIfLoggedIn();

const form = document.querySelector('#registerForm');
const errorBox = document.querySelector('#error');
const btn = form.querySelector('button[type=submit]');

document.querySelector('#showPass').addEventListener('change', (e) => {
  form.password.type = e.target.checked ? 'text' : 'password';
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorBox.textContent = '';
  const name = form.elements.name.value.trim();
  const email = form.email.value.trim();
  const password = form.password.value;

  if (name.length < 2) { errorBox.textContent = 'Name must be at least 2 characters'; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)) { errorBox.textContent = 'Enter a valid email'; return; }
  if (password.length < 8) { errorBox.textContent = 'Password must be at least 8 characters'; return; }

  setLoading(btn, true, 'Create account');
  try {
    await register(name, email, password);
    location.href = 'tasks.html';
  } catch (err) {
    errorBox.textContent = err.message;
    setLoading(btn, false, 'Create account');
  }
});
