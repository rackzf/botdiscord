const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'unmute',
  description: 'Remove timeout (unmute) from a member',
  usage: '!unmute @user [reason]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
        return message.reply({ embeds: [errorEmbed('You need **Moderate Members** permission.')] });
      }

      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Please mention a valid member.')] });
      if (!target.isCommunicationDisabled()) {
        return message.reply({ embeds: [errorEmbed('That member is not currently muted.')] });
      }

      const reason = args.slice(1).join(' ') || 'No reason provided';
      await target.timeout(null, reason);

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('🔊 Member Unmuted')
        .addFields(
          { name: 'User', value: `${target.user.tag}`, inline: true },
          { name: 'Moderator', value: `${message.author.tag}`, inline: true },
          { name: 'Reason', value: reason }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[unmute]', err);
      await message.reply({ embeds: [errorEmbed('Failed to unmute that member.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
