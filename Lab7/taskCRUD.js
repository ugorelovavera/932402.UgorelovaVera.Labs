const db = require('./db');

function createTask(title, description) {
  const stmt = db.prepare(
    'INSERT INTO tasks (title, description, completed) VALUES (?, ?, 0)'
  );
  const info = stmt.run(title, description || '');
  return getTaskById(info.lastInsertRowid);
}

function getAllTasks() {
  return db.prepare('SELECT * FROM tasks ORDER BY created_at DESC').all();
}

function getTaskById(id) {
  return db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
}

function updateTask(id, title, description, completed) {
  const existing = getTaskById(id);
  if (!existing) return null;

  const newTitle = title !== undefined ? title : existing.title;
  const newDesc = description !== undefined ? description : existing.description;
  const newCompleted = completed !== undefined ? completed : existing.completed;

  db.prepare(
    'UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ?'
  ).run(newTitle, newDesc, newCompleted, id);

  return getTaskById(id);
}

function deleteTask(id) {
  const info = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return info.changes > 0;
}

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask
};