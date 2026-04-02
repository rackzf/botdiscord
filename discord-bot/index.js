require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const mongoose = require('mongoose');
const express = require('express');
const config = require('./config');
const loadCommands = require('./handlers/commandLoader');
const loadEvents = require('./handlers/eventLoader');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

client.commands = new Collection();
client.prefix = config.defaultPrefix;

// Express keep-alive server for UptimeRobot
const app = express();

app.get('/', (req, res) => {
  res.send('✅ Chill Server Bot is running!');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Express] Keep-alive server running on port ${PORT}`);
});

// Connect to MongoDB then login
mongoose
  .connect(config.mongoUri)
  .then(() => {
    console.log('[MongoDB] Connected successfully');
    loadCommands(client);
    loadEvents(client);
    return client.login(config.token);
  })
  .catch((err) => {
    console.error('[MongoDB] Connection failed:', err.message);
    process.exit(1);
  });

// Global error handlers — prevent crashes
process.on('unhandledRejection', (err) => {
  console.error('[UnhandledRejection]', err);
});
process.on('uncaughtException', (err) => {
  console.error('[UncaughtException]', err);
});
