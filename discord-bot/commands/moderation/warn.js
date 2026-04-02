const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Warning = require('../../models/Warning');
const config = require('../../config');

module.exports = {
  name: 'warn',
  description: 'Warn a member and store it in the database',
  usage: '!warn @user [reason]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
        return message.reply({ embeds: [errorEmbed('You need **Moderate Members** permission.')] });
      }

      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Please mention a valid member.')] });
      if (target.user.bot) return message.reply({ embeds: [errorEmbed('You cannot warn a bot.')] });

      const reason = args.slice(1).join(' ') || 'No reason provided';

      await Warning.create({
        guildId: message.guild.id,
        userId: target.user.id,
        moderatorId: message.author.id,
        reason,
      });

      const count = await Warning.countDocuments({ guildId: message.guild.id, userId: target.user.id });

      const embed = new EmbedBuilder()
        .setColor(config.warnColor)
        .setTitle('⚠️ Member Warned')
        .addFields(
          { name: 'User', value: `${target.user.tag}`, inline: true },
          { name: 'Moderator', value: `${message.author.tag}`, inline: true },
          { name: 'Total Warnings', value: `${count}`, inline: true },
          { name: 'Reason', value: reason }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });

      // DM the warned user
      try {
        const dm = new EmbedBuilder()
          .setColor(config.warnColor)
          .setTitle(`⚠️ You've been warned in ${message.guild.name}`)
          .addFields({ name: 'Reason', value: reason })
          .setTimestamp();
        await target.user.send({ embeds: [dm] });
      } catch (_) {}
    } catch (err) {
      console.error('[warn]', err);
      await message.reply({ embeds: [errorEmbed('Failed to warn that member.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
