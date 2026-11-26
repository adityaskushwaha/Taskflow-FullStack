import { api } from '../api.js';
import { requireAuth, getUser } from '../auth.js';
import { renderNavbar, toast, setLoading } from '../ui.js';

requireAuth();

const user = getUser();
const profileForm = document.querySelector('#profileForm');
const passForm = document.querySelector('#passwordForm');

renderNavbar();
profileForm.elements.name.value = user.name;
profileForm.email.value = user.email;

profileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = document.querySelector('#profileError');
  const btn = profileForm.querySelector('button');
  err.textContent = '';
  const name = profileForm.elements.name.value.trim();
  if (name.length < 2) { err.textContent = 'Name must be at least 2 characters'; return; }

  setLoading(btn, true, 'Save profile');
  try {
    const { data } = await api('/auth/profile', { method: 'PUT', body: { name } });
    localStorage.setItem('user', JSON.stringify(data));
    renderNavbar();
    toast('Profile updated');
  } catch (e2) {
    err.textContent = e2.message;
  } finally {
    setLoading(btn, false, 'Save profile');
  }
});

passForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = document.querySelector('#passError');
  const btn = passForm.querySelector('button');
  err.textContent = '';
  const currentPassword = passForm.currentPassword.value;
  const newPassword = passForm.newPassword.value;

  if (newPassword.length < 8) { err.textContent = 'New password must be at least 8 characters'; return; }
  if (newPassword !== passForm.confirmPassword.value) { err.textContent = 'Passwords do not match'; return; }

  setLoading(btn, true, 'Change password');
  try {
    await api('/auth/change-password', { method: 'PUT', body: { currentPassword, newPassword } });
    passForm.reset();
    toast('Password changed');
  } catch (e2) {
    err.textContent = e2.message;
  } finally {
    setLoading(btn, false, 'Change password');
  }
});
