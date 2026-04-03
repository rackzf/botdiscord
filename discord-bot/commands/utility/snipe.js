const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'snipe',
  description: 'Show the last deleted message in this channel',
  usage: '!snipe',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const snipe = client.snipes.get(message.channelId);
      if (!snipe) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('👻 No deleted messages to snipe in this channel!')] });
      }

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🔍 Sniped Message')
        .setDescription(snipe.content.slice(0, 2048))
        .setAuthor({ name: snipe.authorTag, iconURL: snipe.authorAvatar ?? undefined })
        .addFields({ name: 'Deleted', value: `<t:${Math.floor(snipe.timestamp / 1000)}:R>` })
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[snipe]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not snipe.')] });
    }
  },
};
