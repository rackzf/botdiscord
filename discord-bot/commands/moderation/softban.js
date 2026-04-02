const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'softban',
  description: 'Softban a member (ban + immediate unban to delete messages)',
  usage: '!softban @user [reason]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
        return message.reply({ embeds: [errEmbed('You need **Ban Members** permission.')] });
      }
      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errEmbed('Please mention a valid member.')] });
      if (!target.bannable) return message.reply({ embeds: [errEmbed('I cannot ban that member.')] });

      const reason = args.slice(1).join(' ') || 'No reason provided';
      await target.ban({ reason: `Softban by ${message.author.tag}: ${reason}`, deleteMessageSeconds: 604800 });
      await message.guild.members.unban(target.user.id, 'Softban unban').catch(() => {});

      const embed = new EmbedBuilder()
        .setColor(config.warnColor)
        .setTitle('🔨 Member Softbanned')
        .addFields(
          { name: 'User', value: `${target.user.tag}`, inline: true },
          { name: 'Moderator', value: `${message.author.tag}`, inline: true },
          { name: 'Reason', value: reason }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[softban]', err);
      await message.reply({ embeds: [errEmbed('Failed to softban that member.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
