require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const db = require('./db');
const bot = require('./index');

const app = express();
const PORT = process.env.WEB_PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/questions', (req, res) => {
  res.json(db.listQuestions());
});

app.post('/api/questions', (req, res) => {
  const { question } = req.body;
  if (!question || !question.trim()) return res.status(400).json({ error: 'question required' });
  const result = db.addQuestion(question.trim());
  res.json({ ok: true, id: result.lastInsertRowid });
});

app.delete('/api/questions/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'invalid id' });
  db.deleteQuestion(id);
  res.json({ ok: true });
});

app.post('/api/post', async (req, res) => {
  try {
    await bot.readyPromise; // ensure client logged in
    await bot.postQuestion();
    res.json({ ok: true });
  } catch (err) {
    console.error('Error triggering post:', err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Web UI listening on http://localhost:${PORT}`);
});
