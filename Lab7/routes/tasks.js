const express = require('express');
const router = express.Router();
const repo = require('../taskCRUD');

router.get('/', (req, res) => {
  const rows = repo.getAllTasks();
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'ID must be a number' });
  const row = repo.getTaskById(id);
  if (!row) return res.status(404).json({ error: 'Task not found' });
  res.json(row);
});

router.post('/', (req, res) => {
  const { title, description } = req.body;
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title is required and must not be empty' });
  }
  const task = repo.createTask(title.trim(), description);
  res.status(201).json(task);
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'ID must be a number' });
  const updated = repo.updateTask(id, req.body.title, req.body.description, req.body.completed);
  if (!updated) return res.status(404).json({ error: 'Task not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'ID must be a number' });
  const deleted = repo.deleteTask(id);
  if (!deleted) return res.status(404).json({ error: 'Task not found' });
  res.json({ message: 'Task deleted' });
});

module.exports = router;   