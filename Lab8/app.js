const express = require('express');
const app = express();
const tasksRouter = require('./routes/tasks');

app.use(express.json());
app.use(express.static('public'));      // отдаём статику из public/
app.use('/api/tasks', tasksRouter);     // API остаётся как было

const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});