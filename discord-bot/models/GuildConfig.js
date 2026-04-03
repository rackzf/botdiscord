const { Schema, model } = require('mongoose');

const guildConfigSchema = new Schema({
  guildId: { type: String, required: true, unique: true },
  // Welcome / Goodbye
  welcomeChannelId: { type: String, default: null },
  welcomeMessage: { type: String, default: 'Welcome {user} to **{server}**! You are member #{count}.' },
  goodbyeChannelId: { type: String, default: null },
  goodbyeMessage: { type: String, default: 'Goodbye {user}. We hope to see you again!' },
  // Auto role
  autoRoleId: { type: String, default: null },
  // Mod log channel (separate from general log)
  modLogChannelId: { type: String, default: null },
  // Ticket system
  ticketCategoryId: { type: String, default: null },
  ticketCount: { type: Number, default: 0 },
  // Auto mod
  antilink: { type: Boolean, default: false },
  antispam: { type: Boolean, default: false },
  antiinvite: { type: Boolean, default: false },
  capsFilter: { type: Boolean, default: false },
  capsPercent: { type: Number, default: 70 },
  blacklistedWords: { type: [String], default: [] },
  whitelistedUsers: { type: [String], default: [] },
  // Levels
  levelUpChannelId: { type: String, default: null },
  // Verification
  verifyRoleId: { type: String, default: null },
});

module.exports = model('GuildConfig', guildConfigSchema);
