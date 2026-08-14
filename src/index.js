require('dotenv').config();
const path = require('path');
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const cron = require('node-cron');
const db = require('./db');

const BOT_TOKEN = process.env.BOT_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;
const GUILD_ID = process.env.GUILD_ID || null;
const CRON_SCHEDULE = process.env.CRON_SCHEDULE || '0 21 * * *'; // default 21:00 UTC

if (!BOT_TOKEN || !CHANNEL_ID) {
  console.error('Missing BOT_TOKEN or CHANNEL_ID in .env');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

let _readyResolve;
const readyPromise = new Promise((res) => { _readyResolve = res; });
async function postQuestion() {
  try {
    const q = db.getNextQuestion();
    if (!q) {
      console.log('No questions found in DB. Add some and run init-db if necessary.');
      return;
    }

    const channel = await client.channels.fetch(CHANNEL_ID);
    if (!channel) {
      console.error('Channel not found:', CHANNEL_ID);
      return;
    }

    if (GUILD_ID && channel.guildId && channel.guildId !== GUILD_ID) {
      console.error(`Configured GUILD_ID (${GUILD_ID}) does not match channel's guild (${channel.guildId}). Aborting post.`);
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle('Question of the Night')
      .setDescription(q.question)
      .setColor(0x6A5ACD)
      .setFooter({ text: `Question ID: ${q.id}` })
      .setTimestamp();

    const message = await channel.send({ embeds: [embed] });

    // create a thread for discussion
    try {
      await message.startThread({ name: `QOTN • ${q.id}`, autoArchiveDuration: 1440 });
    } catch (err) {
      console.warn('Failed to start thread (check bot permissions):', err.message);
    }

    db.markUsed(q.id);
    console.log('Posted question', q.id);
  } catch (err) {
    console.error('Error posting question:', err);
  }
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);

  // Schedule daily posting using CRON_SCHEDULE
  cron.schedule(CRON_SCHEDULE, () => {
    console.log('Cron triggered — posting question');
    postQuestion();
  });

  // If CLI used with --post, post immediately and exit
  if (process.argv.includes('--post')) {
    postQuestion().then(() => process.exit(0));
  }
  _readyResolve();
});

client.login(BOT_TOKEN);

module.exports = { postQuestion, readyPromise, client };
