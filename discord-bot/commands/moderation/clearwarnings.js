const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Warning = require('../../models/Warning');
const config = require('../../config');

module.exports = {
  name: 'clearwarnings',
  description: 'Clear all warnings for a member',
  usage: '!clearwarnings @user',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errorEmbed('You need **Manage Server** permission.')] });
      }

      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Please mention a valid member.')] });

      const result = await Warning.deleteMany({ guildId: message.guild.id, userId: target.user.id });

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('🗑️ Warnings Cleared')
        .setDescription(`Removed **${result.deletedCount}** warning(s) from **${target.user.tag}**.`)
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[clearwarnings]', err);
      await message.reply({ embeds: [errorEmbed('Failed to clear warnings.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
