const { Schema, model } = require('mongoose');

const economySchema = new Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  balance: { type: Number, default: 0 },
  lastDaily: { type: Date, default: null },
  lastWeekly: { type: Date, default: null },
  lastWork: { type: Date, default: null },
});

economySchema.index({ guildId: 1, userId: 1 }, { unique: true });

module.exports = model('Economy', economySchema);
