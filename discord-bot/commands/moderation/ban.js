const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'ban',
  description: 'Ban a member from the server',
  usage: '!ban @user [reason]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
        return message.reply({ embeds: [errorEmbed('You need **Ban Members** permission.')] });
      }

      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Please mention a valid member.')] });
      if (!target.bannable) return message.reply({ embeds: [errorEmbed('I cannot ban that member.')] });

      const reason = args.slice(1).join(' ') || 'No reason provided';
      await target.ban({ reason, deleteMessageSeconds: 86400 });

      const embed = new EmbedBuilder()
        .setColor(config.errorColor)
        .setTitle('🔨 Member Banned')
        .addFields(
          { name: 'User', value: `${target.user.tag}`, inline: true },
          { name: 'Moderator', value: `${message.author.tag}`, inline: true },
          { name: 'Reason', value: reason }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[ban]', err);
      await message.reply({ embeds: [errorEmbed('Failed to ban that member.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
