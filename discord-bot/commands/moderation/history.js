const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const ModCase = require('../../models/ModCase');
const Warning = require('../../models/Warning');
const config = require('../../config');

module.exports = {
  name: 'history',
  description: "View a member's full moderation history",
  usage: '!history @user',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
        return message.reply({ embeds: [errEmbed('You need **Moderate Members** permission.')] });
      }
      const target = message.mentions.users.first();
      if (!target) return message.reply({ embeds: [errEmbed('Please mention a valid user.')] });

      const cases = await ModCase.find({ guildId: message.guild.id, userId: target.id }).sort({ createdAt: -1 }).limit(10);
      const warnCount = await Warning.countDocuments({ guildId: message.guild.id, userId: target.id });

      if (!cases.length && !warnCount) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription(`✅ **${target.tag}** has a clean moderation history.`)] });
      }

      const embed = new EmbedBuilder()
        .setColor(config.warnColor)
        .setTitle(`📋 Mod History — ${target.tag}`)
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setDescription(`Warnings: **${warnCount}** | Cases (last 10): **${cases.length}**`)
        .setTimestamp();

      for (const c of cases) {
        embed.addFields({
          name: `Case #${c.caseNumber} — ${c.type.toUpperCase()} | <t:${Math.floor(c.createdAt.getTime() / 1000)}:R>`,
          value: `**Reason:** ${c.reason}\n**By:** <@${c.moderatorId}>`,
        });
      }
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[history]', err);
      await message.reply({ embeds: [errEmbed('Failed to fetch history.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
