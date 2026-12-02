const db = require('./db');

function createTask(title, description, priority, status) {
  const stmt = db.prepare(
    `INSERT INTO tasks (title, description, priority, status)
     VALUES (?, ?, ?, ?)`
  );
  const info = stmt.run(
    title,
    description || '',
    priority || 'medium',
    status || 'pending'
  );
  return getTaskById(Number(info.lastInsertRowid));
}
function getAllTasks(filters = {}) {
  const { status, priority, sort } = filters;
  let sql = 'SELECT * FROM tasks';
  const params = [];
  const where = [];

  if (status) {
    where.push('status = ?');
    params.push(status);
  }
  if (priority) {
    where.push('priority = ?');
    params.push(priority);
  }
  if (where.length) sql += ' WHERE ' + where.join(' AND ');

  const order = sort === 'asc' ? 'ASC' : 'DESC';
  sql += ` ORDER BY created_at ${order}`;

  return db.prepare(sql).all(...params);
}

function getTaskById(id) {
  return db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
}

function updateTask(id, fields) {
  const existing = getTaskById(id);
  if (!existing) return null;

  const title = fields.title !== undefined ? fields.title : existing.title;
  const description = fields.description !== undefined ? fields.description : existing.description;
  const priority = fields.priority !== undefined ? fields.priority : existing.priority;
  const status = fields.status !== undefined ? fields.status : existing.status;

  db.prepare(
    `UPDATE tasks SET title = ?, description = ?, priority = ?, status = ?
     WHERE id = ?`
  ).run(title, description, priority, status, id);

  return getTaskById(id);
}

function deleteTask(id) {
  const info = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return info.changes > 0;
}

function getProgress() {
  const total = db.prepare('SELECT COUNT(*) AS c FROM tasks').get().c;
  const done = db.prepare("SELECT COUNT(*) AS c FROM tasks WHERE status = 'done'").get().c;
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
}

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getProgress
};