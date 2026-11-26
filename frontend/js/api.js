import { API_URL } from './config.js';

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  const data = await res.json().catch(() => ({}));
  const onAuthPage = /login\.html|register\.html/.test(location.pathname);

  if (res.status === 401 && !onAuthPage) { // token expired -> force login
    localStorage.clear();
    location.href = 'login.html';
  }
  if (!res.ok) {
    const first = data.errors && data.errors[0] && data.errors[0].msg;
    throw new Error(first || data.message || 'Something went wrong');
  }
  return data;
}
