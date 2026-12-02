const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('./tasks.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT CHECK(priority IN ('low','medium','high')) DEFAULT 'medium',
    status TEXT CHECK(status IN ('pending','in_progress','done')) DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

console.log('Подключено к SQLite (tasks.db)');

module.exports = db;