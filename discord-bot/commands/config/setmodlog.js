const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'setmodlog',
  description: 'Set a dedicated mod-log channel for case logging',
  usage: '!setmodlog #channel',
  category: 'Config',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }
      const channel = message.mentions.channels.first();
      if (!channel) return message.reply({ embeds: [errEmbed('Please mention a channel.')] });

      await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, { modLogChannelId: channel.id }, { upsert: true, new: true });

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ Mod-log channel set to <#${channel.id}>.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[setmodlog]', err);
      await message.reply({ embeds: [errEmbed('Failed to set mod-log channel.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
