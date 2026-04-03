const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'stop',
  description: 'Stop music and leave the voice channel',
  usage: '!stop',
  category: 'Music',
  async execute(message, args, client) {
    try {
      const queue = client.distube.getQueue(message.guildId);
      if (!queue) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Nothing is playing!')] });
      }
      await client.distube.stop(message.guildId);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.embedColor).setDescription('⏹️ Stopped the music and cleared the queue.')] });
    } catch (err) {
      console.error('[stop]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not stop.')] });
    }
  },
};
