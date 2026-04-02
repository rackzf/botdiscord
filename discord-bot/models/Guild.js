const { Schema, model } = require('mongoose');

const guildSchema = new Schema({
  guildId: { type: String, required: true, unique: true },
  prefix: { type: String, default: '!' },
  logChannelId: { type: String, default: null },
});

module.exports = model('Guild', guildSchema);
