const mongoose = require('mongoose');

const userXPSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 0 },
  lastXP: { type: Date, default: null },
});

userXPSchema.index({ guildId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('UserXP', userXPSchema);
