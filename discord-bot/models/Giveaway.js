const mongoose = require('mongoose');

const giveawaySchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  messageId: { type: String, default: null },
  prize: { type: String, required: true },
  winnerCount: { type: Number, default: 1 },
  endTime: { type: Date, required: true },
  hostedBy: { type: String, required: true },
  ended: { type: Boolean, default: false },
  winners: [String],
  entries: [String],
});

module.exports = mongoose.model('Giveaway', giveawaySchema);
