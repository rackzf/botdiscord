const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const ModCase = require('../../models/ModCase');
const config = require('../../config');

module.exports = {
  name: 'case',
  description: 'View a specific moderation case by number',
  usage: '!case <number>',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
        return message.reply({ embeds: [errEmbed('You need **Moderate Members** permission.')] });
      }
      const num = parseInt(args[0]);
      if (isNaN(num)) return message.reply({ embeds: [errEmbed('Provide a valid case number.')] });

      const modCase = await ModCase.findOne({ guildId: message.guild.id, caseNumber: num });
      if (!modCase) return message.reply({ embeds: [errEmbed(`Case #${num} not found.`)] });

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`📁 Case #${modCase.caseNumber} — ${modCase.type.toUpperCase()}`)
        .addFields(
          { name: 'User', value: `${modCase.userTag} (<@${modCase.userId}>)`, inline: true },
          { name: 'Moderator', value: `${modCase.moderatorTag} (<@${modCase.moderatorId}>)`, inline: true },
          { name: 'Date', value: `<t:${Math.floor(modCase.createdAt.getTime() / 1000)}:F>`, inline: true },
          { name: 'Reason', value: modCase.reason }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[case]', err);
      await message.reply({ embeds: [errEmbed('Failed to fetch case.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
