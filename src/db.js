const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'questions.db');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

ensureDir(path.dirname(DB_PATH));

const db = new Database(DB_PATH);

// Initialize schema
db.exec(`
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  used INTEGER DEFAULT 0
);
`);

module.exports = {
  getNextQuestion() {
    let row = db.prepare('SELECT * FROM questions WHERE used=0 ORDER BY id LIMIT 1').get();
    if (!row) {
      db.prepare('UPDATE questions SET used=0').run();
      row = db.prepare('SELECT * FROM questions WHERE used=0 ORDER BY id LIMIT 1').get();
    }
    return row;
  },
  markUsed(id) {
    db.prepare('UPDATE questions SET used=1 WHERE id = ?').run(id);
  },
  resetAll() {
    db.prepare('UPDATE questions SET used=0').run();
  },
  listQuestions() {
    return db.prepare('SELECT * FROM questions ORDER BY id').all();
  },
  addQuestion(question) {
    return db.prepare('INSERT INTO questions (question) VALUES (?)').run(question);
  },
  deleteQuestion(id) {
    return db.prepare('DELETE FROM questions WHERE id = ?').run(id);
  },
  dbPath: DB_PATH
};
