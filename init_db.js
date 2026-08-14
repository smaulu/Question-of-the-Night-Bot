// Simple DB initializer — will create the database and schema if missing
require('dotenv').config();
const db = require('./src/db');

console.log('Database path:', db.dbPath);
console.log('If you want to add questions, use a sqlite client or the following SQL examples:');
console.log("INSERT INTO questions (question) VALUES ('What fictional world would you most like to live in?');");
console.log("INSERT INTO questions (question) VALUES ('If you could learn one new skill instantly, what would it be?');");
console.log('\nRun the bot with `npm start` after setting BOT_TOKEN and CHANNEL_ID in .env');
