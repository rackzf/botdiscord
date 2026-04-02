const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Guild = require('../../models/Guild');
const config = require('../../config');

module.exports = {
  name: 'setlogchannel',
  description: 'Set the channel for server logs',
  usage: '!setlogchannel #channel',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errorEmbed('You need **Manage Server** permission.')] });
      }

      const channel = message.mentions.channels.first();
      if (!channel) return message.reply({ embeds: [errorEmbed('Please mention a valid channel.')] });

      await Guild.findOneAndUpdate(
        { guildId: message.guild.id },
        { logChannelId: channel.id },
        { upsert: true, new: true }
      );

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ Log channel set to <#${channel.id}>.`)
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[setlogchannel]', err);
      await message.reply({ embeds: [errorEmbed('Failed to set log channel.')] });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
