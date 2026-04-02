const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Warning = require('../../models/Warning');
const config = require('../../config');

module.exports = {
  name: 'warnings',
  description: 'View warnings for a member',
  usage: '!warnings @user',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
        return message.reply({ embeds: [errorEmbed('You need **Moderate Members** permission.')] });
      }

      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Please mention a valid member.')] });

      const warnings = await Warning.find({ guildId: message.guild.id, userId: target.user.id }).sort({ createdAt: -1 }).limit(10);

      if (!warnings.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription(`✅ **${target.user.tag}** has no warnings.`)] });
      }

      const embed = new EmbedBuilder()
        .setColor(config.warnColor)
        .setTitle(`⚠️ Warnings for ${target.user.tag}`)
        .setDescription(`Total: **${warnings.length}** (showing last 10)`)
        .setTimestamp();

      warnings.forEach((w, i) => {
        embed.addFields({
          name: `#${i + 1} — <t:${Math.floor(w.createdAt.getTime() / 1000)}:R>`,
          value: `**Reason:** ${w.reason}\n**By:** <@${w.moderatorId}>`,
        });
      });

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[warnings]', err);
      await message.reply({ embeds: [errorEmbed('Failed to fetch warnings.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
