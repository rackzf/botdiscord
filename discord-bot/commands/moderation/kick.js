const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'kick',
  description: 'Kick a member from the server',
  usage: '!kick @user [reason]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.KickMembers)) {
        return message.reply({ embeds: [errorEmbed('You need **Kick Members** permission.')] });
      }

      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Please mention a valid member.')] });
      if (!target.kickable) return message.reply({ embeds: [errorEmbed('I cannot kick that member.')] });

      const reason = args.slice(1).join(' ') || 'No reason provided';
      await target.kick(reason);

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('👢 Member Kicked')
        .addFields(
          { name: 'User', value: `${target.user.tag}`, inline: true },
          { name: 'Moderator', value: `${message.author.tag}`, inline: true },
          { name: 'Reason', value: reason }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[kick]', err);
      await message.reply({ embeds: [errorEmbed('Failed to kick that member.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
