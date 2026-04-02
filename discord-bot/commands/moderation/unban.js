const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'unban',
  description: 'Unban a user by their ID',
  usage: '!unban <userID> [reason]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
        return message.reply({ embeds: [errorEmbed('You need **Ban Members** permission.')] });
      }

      const userId = args[0];
      if (!userId) return message.reply({ embeds: [errorEmbed('Please provide a user ID.')] });

      const reason = args.slice(1).join(' ') || 'No reason provided';
      const ban = await message.guild.bans.fetch(userId).catch(() => null);
      if (!ban) return message.reply({ embeds: [errorEmbed('That user is not banned.')] });

      await message.guild.members.unban(userId, reason);

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('✅ User Unbanned')
        .addFields(
          { name: 'User', value: `${ban.user.tag} (${userId})`, inline: true },
          { name: 'Moderator', value: `${message.author.tag}`, inline: true },
          { name: 'Reason', value: reason }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[unban]', err);
      await message.reply({ embeds: [errorEmbed('Failed to unban that user.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
