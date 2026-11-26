import { login, redirectIfLoggedIn } from '../auth.js';
import { setLoading } from '../ui.js';

redirectIfLoggedIn();

const form = document.querySelector('#loginForm');
const errorBox = document.querySelector('#error');
const btn = form.querySelector('button[type=submit]');

document.querySelector('#showPass').addEventListener('change', (e) => {
  form.password.type = e.target.checked ? 'text' : 'password';
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorBox.textContent = '';
  const email = form.email.value.trim();
  const password = form.password.value;
  if (!email || !password) { errorBox.textContent = 'Email and password are required'; return; }

  setLoading(btn, true, 'Login');
  try {
    await login(email, password);
    location.href = 'tasks.html';
  } catch (err) {
    errorBox.textContent = err.message;
    setLoading(btn, false, 'Login');
  }
});
