const { EmbedBuilder } = require('discord.js');
const AFK = require('../../models/AFK');
const config = require('../../config');

module.exports = {
  name: 'afk',
  description: 'Set yourself as AFK with an optional reason',
  usage: '!afk [reason]',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const reason = args.join(' ') || 'AFK';

      await AFK.findOneAndUpdate(
        { guildId: message.guild.id, userId: message.author.id },
        { reason, since: new Date() },
        { upsert: true, new: true }
      );

      const embed = new EmbedBuilder()
        .setColor(config.warnColor)
        .setDescription(`💤 You are now AFK: **${reason}**`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[afk]', err);
      await message.reply({ content: '❌ Failed to set AFK.' });
    }
  },
};
