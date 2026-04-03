const { EmbedBuilder } = require('discord.js');
const Guild = require('../models/Guild');
const config = require('../config');

module.exports = {
  name: 'messageDelete',
  async execute(message, client) {
    try {
      // Store in snipe tracker
      if (message.content && !message.author?.bot) {
        client.snipes.set(message.channelId, {
          content: message.content,
          authorTag: message.author?.tag ?? 'Unknown',
          authorAvatar: message.author?.displayAvatarURL({ dynamic: true }) ?? null,
          timestamp: Date.now(),
        });
      }

      if (!message.guild || message.author?.bot) return;

      const guildData = await Guild.findOne({ guildId: message.guild.id });
      if (!guildData?.logChannelId) return;

      const logChannel = message.guild.channels.cache.get(guildData.logChannelId);
      if (!logChannel) return;

      const embed = new EmbedBuilder()
        .setColor(config.errorColor)
        .setTitle('🗑️ Message Deleted')
        .addFields(
          { name: 'Author', value: message.author ? `${message.author.tag} (<@${message.author.id}>)` : 'Unknown', inline: true },
          { name: 'Channel', value: `<#${message.channelId}>`, inline: true },
          { name: 'Content', value: message.content?.slice(0, 1024) || '*No text content*' }
        )
        .setTimestamp();

      await logChannel.send({ embeds: [embed] });
    } catch (err) {
      console.error('[messageDelete]', err);
    }
  },
};
