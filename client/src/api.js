const BASE = import.meta.env.VITE_API_URL || '/api';
const KEY = 'taskdesk_token';

export const tokenStore = {
  get: () => localStorage.getItem(KEY),
  set: (t) => localStorage.setItem(KEY, t),
  clear: () => localStorage.removeItem(KEY),
};

async function request(path, { method = 'GET', body } = {}) {
  const token = tokenStore.get();
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),
  updateProfile: (b) => request('/profile', { method: 'PUT', body: b }),
  changePassword: (b) => request('/profile/password', { method: 'PUT', body: b }),
  tasks: (params) => request('/tasks?' + new URLSearchParams(params)),
  stats: () => request('/tasks/stats'),
  createTask: (b) => request('/tasks', { method: 'POST', body: b }),
  updateTask: (id, b) => request(`/tasks/${id}`, { method: 'PUT', body: b }),
  setComplete: (id, completed) => request(`/tasks/${id}/complete`, { method: 'PATCH', body: { completed } }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};
