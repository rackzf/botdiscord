const { Schema, model } = require('mongoose');

const ticketSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  userId: { type: String, required: true },
  ticketNumber: { type: Number, required: true },
  open: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = model('Ticket', ticketSchema);
