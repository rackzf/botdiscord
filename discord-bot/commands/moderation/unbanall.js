const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'unbanall',
  description: 'Unban all banned users from the server',
  usage: '!unbanall',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
        return message.reply({ embeds: [errEmbed('You need **Ban Members** permission.')] });
      }
      const bans = await message.guild.bans.fetch();
      if (!bans.size) return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('ℹ️ There are no banned users.')] });

      const status = await message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription(`⏳ Unbanning **${bans.size}** users...`)] });
      let count = 0;
      for (const [, ban] of bans) {
        await message.guild.members.unban(ban.user.id, `Mass unban by ${message.author.tag}`).catch(() => {});
        count++;
      }
      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ Unbanned **${count}** users.`)
        .setTimestamp();
      await status.edit({ embeds: [embed] });
    } catch (err) {
      console.error('[unbanall]', err);
      await message.reply({ embeds: [errEmbed('Failed to unban all users.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
