const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'skip',
  description: 'Skip the current song',
  usage: '!skip',
  category: 'Music',
  async execute(message, args, client) {
    try {
      const queue = client.distube.getQueue(message.guildId);
      if (!queue) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Nothing is playing!')] });
      }
      if (queue.songs.length <= 1) {
        await client.distube.stop(message.guildId);
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.embedColor).setDescription('⏹️ Skipped the last song and stopped the queue.')] });
      }
      await client.distube.skip(message.guildId);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription('⏭️ Skipped to the next song!')] });
    } catch (err) {
      console.error('[skip]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not skip.')] });
    }
  },
};
