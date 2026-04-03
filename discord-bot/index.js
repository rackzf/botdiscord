require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection, EmbedBuilder } = require('discord.js');
const { DisTube } = require('distube');
const mongoose = require('mongoose');
const express = require('express');
const config = require('./config');
const loadCommands = require('./handlers/commandLoader');
const loadEvents = require('./handlers/eventLoader');

// Global footer patch — adds "made by rackzf" to every embed automatically
const _originalToJSON = EmbedBuilder.prototype.toJSON;
EmbedBuilder.prototype.toJSON = function () {
  if (!this.data.footer) {
    this.setFooter({ text: 'made by rackzf' });
  }
  return _originalToJSON.call(this);
};

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildVoiceStates,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

client.commands = new Collection();
client.prefix = config.defaultPrefix;
client.snipes = new Map();
client.giveawayTimers = new Map();

// Express keep-alive server
const app = express();
app.get('/', (req, res) => res.send('Bot is running'));
app.listen(3000, '0.0.0.0', () => console.log('[Express] Keep-alive server running on port 3000'));

// DisTube music system
client.distube = new DisTube(client, {
  emitNewSongOnly: true,
  joinNewVoiceChannel: true,
});

client.distube.on('playSong', (queue, song) => {
  queue.textChannel?.send({
    embeds: [
      new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🎵 Now Playing')
        .setDescription(`**[${song.name}](${song.url})**`)
        .addFields(
          { name: 'Duration', value: song.formattedDuration, inline: true },
          { name: 'Requested by', value: song.user?.tag ?? 'Unknown', inline: true },
        ),
    ],
  }).catch(() => {});
});

client.distube.on('addSong', (queue, song) => {
  queue.textChannel?.send({
    embeds: [
      new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ Added **[${song.name}](${song.url})** to the queue. Position: **#${queue.songs.length}**`),
    ],
  }).catch(() => {});
});

client.distube.on('finish', (queue) => {
  queue.textChannel?.send({
    embeds: [
      new EmbedBuilder()
        .setColor(config.embedColor)
        .setDescription('✅ Queue finished. Thanks for listening!'),
    ],
  }).catch(() => {});
});

client.distube.on('error', (channel, error) => {
  console.error('[DisTube]', error);
  if (channel?.send) {
    channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor(config.errorColor)
          .setDescription(`❌ Music error: ${error.message}`),
      ],
    }).catch(() => {});
  }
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

process.on('unhandledRejection', (err) => console.error('[UnhandledRejection]', err));
process.on('uncaughtException', (err) => console.error('[UncaughtException]', err));
