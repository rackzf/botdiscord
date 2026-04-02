const { EmbedBuilder } = require('discord.js');
const Guild = require('../models/Guild');
const config = require('../config');

module.exports = {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage, client) {
    try {
      if (!newMessage.guild || newMessage.author?.bot) return;
      if (oldMessage.content === newMessage.content) return;

      const guildData = await Guild.findOne({ guildId: newMessage.guild.id });
      if (!guildData?.logChannelId) return;

      const logChannel = newMessage.guild.channels.cache.get(guildData.logChannelId);
      if (!logChannel) return;

      const embed = new EmbedBuilder()
        .setColor(config.warnColor)
        .setTitle('✏️ Message Edited')
        .addFields(
          { name: 'Author', value: `${newMessage.author.tag} (<@${newMessage.author.id}>)`, inline: true },
          { name: 'Channel', value: `<#${newMessage.channelId}>`, inline: true },
          { name: 'Before', value: oldMessage.content?.slice(0, 512) || '*Unknown*' },
          { name: 'After', value: newMessage.content?.slice(0, 512) || '*Empty*' }
        )
        .setTimestamp();

      await logChannel.send({ embeds: [embed] });
    } catch (err) {
      console.error('[messageUpdate]', err);
    }
  },
};
