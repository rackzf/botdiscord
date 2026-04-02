const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'capsfilter',
  description: 'Toggle caps filter on/off. Optionally set threshold % (default 70)',
  usage: '!capsfilter <on|off> [percent]',
  category: 'AutoMod',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }
      const toggle = args[0]?.toLowerCase();
      if (!['on', 'off'].includes(toggle)) return message.reply({ embeds: [errEmbed('Use `on` or `off`.')] });

      const enabled = toggle === 'on';
      const pct = parseInt(args[1]);
      const update = { capsFilter: enabled };
      if (!isNaN(pct) && pct >= 1 && pct <= 100) update.capsPercent = pct;

      await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, update, { upsert: true, new: true });

      const embed = new EmbedBuilder()
        .setColor(enabled ? config.successColor : config.warnColor)
        .setDescription(`🔤 Caps Filter is now **${enabled ? 'enabled' : 'disabled'}**${!isNaN(pct) ? ` with a ${pct}% threshold` : ''}.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[capsfilter]', err);
      await message.reply({ embeds: [errEmbed('Failed to toggle caps filter.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
