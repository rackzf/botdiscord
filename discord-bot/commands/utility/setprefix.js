const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Guild = require('../../models/Guild');
const config = require('../../config');

module.exports = {
  name: 'setprefix',
  description: 'Change the bot prefix for this server',
  usage: '!setprefix <new prefix>',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errorEmbed('You need **Manage Server** permission.')] });
      }

      const newPrefix = args[0];
      if (!newPrefix) return message.reply({ embeds: [errorEmbed('Please provide a new prefix.')] });
      if (newPrefix.length > 5) return message.reply({ embeds: [errorEmbed('Prefix must be 5 characters or fewer.')] });

      await Guild.findOneAndUpdate(
        { guildId: message.guild.id },
        { prefix: newPrefix },
        { upsert: true, new: true }
      );

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ Prefix updated to \`${newPrefix}\``)
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[setprefix]', err);
      await message.reply({ embeds: [errorEmbed('Failed to update prefix.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
