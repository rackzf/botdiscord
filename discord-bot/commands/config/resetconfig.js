const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'resetconfig',
  description: 'Reset all server configuration to defaults',
  usage: '!resetconfig confirm',
  category: 'Config',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
        return message.reply({ embeds: [errEmbed('You need **Administrator** permission.')] });
      }
      if (args[0]?.toLowerCase() !== 'confirm') {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('⚠️ This will reset all server config. Type `!resetconfig confirm` to proceed.')] });
      }

      await GuildConfig.findOneAndDelete({ guildId: message.guild.id });

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription('✅ Server configuration has been reset to defaults.')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[resetconfig]', err);
      await message.reply({ embeds: [errEmbed('Failed to reset config.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
