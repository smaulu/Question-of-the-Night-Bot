Question Bot

This Discord bot posts a "Question of the Night" from a local SQLite database and creates a discussion thread for each question.

Quick start

1) Install dependencies

```bash
cd "Question Bot"
npm install
```

2) Initialize DB (creates the DB file and schema)

```bash
npm run init-db
```

3) Edit `.env` and set `BOT_TOKEN` and `CHANNEL_ID` (see `.env.example`)

4) Add questions to the DB (use sqlite3 or a GUI). Example SQL:

```sql
INSERT INTO questions (question) VALUES ('What is your favorite movie and why?');
INSERT INTO questions (question) VALUES ('If you could have dinner with anyone, living or dead, who would it be?');
```

5) Start the bot

```bash
npm start
```

6) To post immediately once (without waiting for schedule):

```bash
npm run post-now
```

Notes

- The bot schedules daily posts according to `CRON_SCHEDULE` in `.env` (defaults to `0 21 * * *`).
- Each post will create a thread named `QOTN • <id>` (requires Manage Threads permission).
- Ensure the bot has permission to send messages and create threads in the configured channel.
