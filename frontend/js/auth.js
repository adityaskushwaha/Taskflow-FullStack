import { api } from './api.js';

export async function login(email, password) {
  const { data } = await api('/auth/login', { method: 'POST', body: { email, password } });
  saveSession(data);
}

export async function register(name, email, password) {
  const { data } = await api('/auth/register', { method: 'POST', body: { name, email, password } });
  saveSession(data);
}

function saveSession(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
}

export const logout = () => { localStorage.clear(); location.href = 'login.html'; };
export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');
export const isLoggedIn = () => !!localStorage.getItem('token');

// call at the top of every private page
export function requireAuth() {
  if (!isLoggedIn() || !getUser()) location.href = 'login.html';
}

// call on login/register: skip them if already signed in
export function redirectIfLoggedIn() {
  if (isLoggedIn()) location.href = 'tasks.html';
}
