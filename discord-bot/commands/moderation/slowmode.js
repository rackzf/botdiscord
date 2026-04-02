const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'slowmode',
  description: 'Set slowmode on a channel. Use 0 to disable.',
  usage: '!slowmode <seconds>',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Channels** permission.')] });
      }
      const seconds = parseInt(args[0]);
      if (isNaN(seconds) || seconds < 0 || seconds > 21600) {
        return message.reply({ embeds: [errEmbed('Provide a value between `0` and `21600` seconds.')] });
      }
      await message.channel.setRateLimitPerUser(seconds);
      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(seconds === 0 ? '✅ Slowmode **disabled**.' : `✅ Slowmode set to **${seconds}s**.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[slowmode]', err);
      await message.reply({ embeds: [errEmbed('Failed to set slowmode.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
