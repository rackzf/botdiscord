const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'antispam',
  description: 'Toggle anti-spam auto moderation on/off (5 msgs in 5s)',
  usage: '!antispam <on|off>',
  category: 'AutoMod',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }
      const toggle = args[0]?.toLowerCase();
      if (!['on', 'off'].includes(toggle)) return message.reply({ embeds: [errEmbed('Use `on` or `off`.')] });

      const enabled = toggle === 'on';
      await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, { antispam: enabled }, { upsert: true, new: true });

      const embed = new EmbedBuilder()
        .setColor(enabled ? config.successColor : config.warnColor)
        .setDescription(`🛡️ Anti-Spam is now **${enabled ? 'enabled' : 'disabled'}**.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[antispam]', err);
      await message.reply({ embeds: [errEmbed('Failed to toggle anti-spam.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
