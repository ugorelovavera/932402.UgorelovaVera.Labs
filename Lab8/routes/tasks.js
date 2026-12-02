const express = require('express');
const router = express.Router();
const repo = require('../taskCRUD');

router.get('/', (req, res) => {
  const { status, priority, sort } = req.query;
  const rows = repo.getAllTasks({ status, priority, sort });
  res.json(rows);
});

router.post('/', (req, res) => {
  const { title, description, priority, status } = req.body;
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title is required and must not be empty' });
  }
  const task = repo.createTask(title.trim(), description, priority, status);
  res.status(201).json(task);
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'ID must be a number' });
  if (req.body.title !== undefined &&
      (typeof req.body.title !== 'string' || req.body.title.trim() === '')) {
    return res.status(400).json({ error: 'title must not be empty' });
  }
  const updated = repo.updateTask(id, req.body);  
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