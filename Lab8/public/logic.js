(function () {
  const root = document.documentElement;
  const grid = document.getElementById('grid');
  const emptyMsg = document.getElementById('emptyMsg');
  const progressText = document.getElementById('progressText');
  const progressFill = document.getElementById('progressFill');
  const progressTrack = document.getElementById('progressTrack');
  const dialog = document.getElementById('taskDialog');
  const form = document.getElementById('taskForm');
  const errorEl = document.getElementById('formError');
  const dialogTitle = document.getElementById('dialogTitle');
  const idInput = document.getElementById('taskId');
  const titleInput = document.getElementById('taskTitle');
  const descInput = document.getElementById('taskDesc');
  const priorityInput = document.getElementById('taskPriority');
  const statusInput = document.getElementById('taskStatus');

  const statusLabel = { pending: 'Ожидает', in_progress: 'В работе', done: 'Готово' };
  const priorityLabel = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };

  // ---------- Тема ----------
  const saved = localStorage.getItem('theme');
  if (saved) root.setAttribute('data-theme', saved);
  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  // ---------- Рендер ----------
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function renderTasks(tasks) {
    if (!tasks.length) {
      grid.innerHTML = '';
      emptyMsg.style.display = '';
      return;
    }
    emptyMsg.style.display = 'none';
    grid.innerHTML = tasks.map(t => `
      <article class="card card--${t.status}" data-id="${t.id}">
        <h2 class="card__title">${escapeHtml(t.title)}</h2>
        <p class="card__desc">${escapeHtml(t.description || '')}</p>
        <div class="card__meta">
          <span class="badge badge--${t.priority}">${priorityLabel[t.priority] || t.priority}</span>
          <span class="badge">${statusLabel[t.status] || t.status}</span>
        </div>
        <div class="card__actions">
          <button class="btn btn--small btn--edit" data-id="${t.id}">Редактировать</button>
          <button class="btn btn--small btn--danger btn--delete" data-id="${t.id}">Удалить</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('.btn--edit').forEach(b =>
      b.addEventListener('click', () => onEdit(b.dataset.id)));
    grid.querySelectorAll('.btn--delete').forEach(b =>
      b.addEventListener('click', () => onDelete(b.dataset.id)));
  }

  function renderProgress(tasks) {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const percent = total ? Math.round((done / total) * 100) : 0;
    progressText.textContent = `${done} из ${total} (${percent}%)`;
    progressFill.style.width = percent + '%';
    progressTrack.setAttribute('aria-valuenow', percent);
  }

  // ---------- Загрузка с API ----------
  async function loadTasks() {
    const params = new URLSearchParams({
      status: document.getElementById('filterStatus').value,
      priority: document.getElementById('filterPriority').value,
      sort: document.getElementById('filterSort').value
    });
    try {
      const res = await fetch('/api/tasks?' + params.toString());
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const tasks = await res.json();
      renderTasks(tasks);

      // Прогресс по всем задачам (не только отфильтрованным)
      const allRes = await fetch('/api/tasks');
      const all = allRes.ok ? await allRes.json() : tasks;
      renderProgress(all);
    } catch (e) {
      emptyMsg.style.display = '';
      emptyMsg.textContent = 'Ошибка загрузки: ' + e.message;
    }
  }

  document.getElementById('filtersForm').addEventListener('submit', (e) => {
    e.preventDefault();
    loadTasks();
  });

  // ---------- Модальное окно ----------
  function openDialog(task) {
    errorEl.textContent = '';
    if (task) {
      dialogTitle.textContent = 'Редактировать задачу';
      idInput.value = task.id;
      titleInput.value = task.title;
      descInput.value = task.description || '';
      priorityInput.value = task.priority || 'medium';
      statusInput.value = task.status || 'pending';
    } else {
      dialogTitle.textContent = 'Новая задача';
      idInput.value = '';
      titleInput.value = '';
      descInput.value = '';
      priorityInput.value = 'medium';
      statusInput.value = 'pending';
    }
    dialog.showModal();
  }

  document.getElementById('addBtn').addEventListener('click', () => openDialog(null));
  document.getElementById('cancelBtn').addEventListener('click', () => dialog.close());

  async function onEdit(id) {
    try {
      const res = await fetch('/api/tasks/' + id);
      if (!res.ok) { alert('Не удалось загрузить задачу'); return; }
      openDialog(await res.json());
    } catch (e) {
      alert('Сеть недоступна');
    }
  }

  async function onDelete(id) {
    if (!confirm('Удалить задачу?')) return;
    try {
      const res = await fetch('/api/tasks/' + id, { method: 'DELETE' });
      if (res.ok) loadTasks();
      else alert('Ошибка удаления (' + res.status + ')');
    } catch (e) {
      alert('Сеть недоступна');
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.textContent = '';
    const title = titleInput.value.trim();
    if (!title) { errorEl.textContent = 'Заголовок не может быть пустым'; return; }

    const payload = {
      title,
      description: descInput.value.trim(),
      priority: priorityInput.value,
      status: statusInput.value
    };
    const id = idInput.value;
    const url = id ? '/api/tasks/' + id : '/api/tasks';
    const method = id ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        errorEl.textContent = err.error || 'Ошибка сохранения (' + res.status + ')';
        return;
      }
      dialog.close();
      loadTasks();
    } catch (e) {
      errorEl.textContent = 'Сеть недоступна';
    }
  });

  loadTasks();
})();