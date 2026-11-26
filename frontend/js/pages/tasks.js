import { api } from '../api.js';
import { requireAuth } from '../auth.js';
import { renderNavbar, toast, setLoading } from '../ui.js';
import { escapeHTML, debounce, formatDate } from '../utils.js';

requireAuth();
renderNavbar();

const list = document.querySelector('#taskList');
const pager = document.querySelector('#pagination');
const dialog = document.querySelector('#taskDialog');
const form = document.querySelector('#taskForm');
const formError = document.querySelector('#formError');
const saveBtn = document.querySelector('#saveBtn');

const state = { page: 1, search: '', status: '', priority: '', sort: '-createdAt' };
let tasksById = {};
let editingId = null;

async function loadTasks() {
  list.innerHTML = '<p class="loading">Loading…</p>';
  try {
    const q = new URLSearchParams({ page: state.page, limit: 6, sort: state.sort });
    if (state.search) q.set('search', state.search);
    if (state.status) q.set('status', state.status);
    if (state.priority) q.set('priority', state.priority);

    const { data, pagination } = await api(`/tasks?${q}`);
    tasksById = Object.fromEntries(data.map((t) => [t._id, t]));

    list.innerHTML = data.length
      ? data.map(taskCard).join('')
      : '<p class="empty">No tasks found. Click “New task” to add one.</p>';
    renderPagination(pagination);
  } catch (err) {
    list.innerHTML = `<p class="error">${escapeHTML(err.message)}</p>`;
    pager.innerHTML = '';
  }
}

function taskCard(t) {
  return `
    <article class="card">
      <div class="card-head">
        <h3>${escapeHTML(t.title)}</h3>
        <div>
          <span class="badge ${escapeHTML(t.status)}">${escapeHTML(t.status)}</span>
          <span class="badge ${escapeHTML(t.priority)}">${escapeHTML(t.priority)}</span>
        </div>
      </div>
      ${t.description ? `<p>${escapeHTML(t.description)}</p>` : ''}
      <p class="meta">Due: ${formatDate(t.dueDate)}</p>
      <div class="actions">
        <button class="btn btn-sm btn-light" data-action="edit" data-id="${t._id}">Edit</button>
        <button class="btn btn-sm btn-danger" data-action="delete" data-id="${t._id}">Delete</button>
      </div>
    </article>`;
}

function renderPagination({ page, pages, total }) {
  if (total === 0) { pager.innerHTML = ''; return; }
  pager.innerHTML = `
    <button class="btn btn-sm" id="prev" ${page <= 1 ? 'disabled' : ''}>Prev</button>
    <span>Page ${page} of ${pages} (${total} tasks)</span>
    <button class="btn btn-sm" id="next" ${page >= pages ? 'disabled' : ''}>Next</button>`;
  document.querySelector('#prev').onclick = () => { state.page--; loadTasks(); };
  document.querySelector('#next').onclick = () => { state.page++; loadTasks(); };
}

// filters
document.querySelector('#search').addEventListener('input', debounce((e) => {
  state.search = e.target.value.trim(); state.page = 1; loadTasks();
}));
[['#statusFilter', 'status'], ['#priorityFilter', 'priority'], ['#sortSelect', 'sort']].forEach(([sel, key]) => {
  document.querySelector(sel).addEventListener('change', (e) => {
    state[key] = e.target.value; state.page = 1; loadTasks();
  });
});

// open / close dialog
function openForm(task) {
  editingId = task ? task._id : null;
  document.querySelector('#dialogTitle').textContent = task ? 'Edit task' : 'New task';
  form.elements.title.value = task ? task.title : '';
  form.description.value = task ? task.description || '' : '';
  form.status.value = task ? task.status : 'todo';
  form.priority.value = task ? task.priority : 'medium';
  form.dueDate.value = task && task.dueDate ? task.dueDate.slice(0, 10) : '';
  formError.textContent = '';
  dialog.showModal();
}
document.querySelector('#newTaskBtn').addEventListener('click', () => openForm(null));
document.querySelector('#cancelBtn').addEventListener('click', () => dialog.close());

// save (create or update)
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.textContent = '';
  const title = form.elements.title.value.trim();
  if (!title) { formError.textContent = 'Title is required'; return; }

  const body = {
    title,
    description: form.description.value.trim(),
    status: form.status.value,
    priority: form.priority.value,
    dueDate: form.dueDate.value || '',
  };

  setLoading(saveBtn, true, 'Save');
  try {
    const wasEditing = !!editingId;
    if (wasEditing) await api(`/tasks/${editingId}`, { method: 'PUT', body });
    else await api('/tasks', { method: 'POST', body });
    dialog.close();
    toast(wasEditing ? 'Task updated' : 'Task created');
    loadTasks();
  } catch (err) {
    formError.textContent = err.message;
  } finally {
    setLoading(saveBtn, false, 'Save');
  }
});

// edit / delete buttons (event delegation)
list.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;

  if (btn.dataset.action === 'edit') return openForm(tasksById[id]);

  if (btn.dataset.action === 'delete') {
    if (!confirm('Delete this task?')) return;
    try {
      await api(`/tasks/${id}`, { method: 'DELETE' });
      toast('Task deleted');
      if (Object.keys(tasksById).length === 1 && state.page > 1) state.page--;
      loadTasks();
    } catch (err) {
      toast(err.message, 'error');
    }
  }
});

loadTasks();
