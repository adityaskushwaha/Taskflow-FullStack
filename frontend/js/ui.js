import { getUser, logout } from './auth.js';
import { escapeHTML } from './utils.js';

export function toast(message, type = 'success') {
  let box = document.querySelector('#toasts');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toasts';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

export function renderNavbar() {
  const nav = document.querySelector('#navbar');
  if (!nav) return;
  const user = getUser();
  nav.className = 'navbar';
  nav.innerHTML = `
    <span class="brand">TaskFlow</span>
    <span>
      <a href="tasks.html">Tasks</a>
      <a href="profile.html">Profile</a>
    </span>
    <span>${escapeHTML(user ? user.name : '')} <button id="logoutBtn" type="button">Logout</button></span>`;
  nav.querySelector('#logoutBtn').addEventListener('click', logout);
}

export function setLoading(btn, loading, text) {
  btn.disabled = loading;
  if (text) btn.textContent = loading ? 'Please wait…' : text;
}
