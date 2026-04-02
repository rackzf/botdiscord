const { Schema, model } = require('mongoose');

const modCaseSchema = new Schema({
  guildId: { type: String, required: true },
  caseNumber: { type: Number, required: true },
  type: { type: String, required: true }, // kick, ban, mute, warn, etc.
  userId: { type: String, required: true },
  userTag: { type: String, required: true },
  moderatorId: { type: String, required: true },
  moderatorTag: { type: String, required: true },
  reason: { type: String, default: 'No reason provided' },
  createdAt: { type: Date, default: Date.now },
});

modCaseSchema.index({ guildId: 1, caseNumber: 1 }, { unique: true });

module.exports = model('ModCase', modCaseSchema);
