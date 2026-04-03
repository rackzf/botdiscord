const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'queue',
  description: 'View the current music queue',
  usage: '!queue',
  category: 'Music',
  async execute(message, args, client) {
    try {
      const queue = client.distube.getQueue(message.guildId);
      if (!queue || !queue.songs.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('📭 The queue is empty.')] });
      }

      const current = queue.songs[0];
      const upcoming = queue.songs.slice(1, 11);

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🎵 Music Queue')
        .addFields({ name: '▶️ Now Playing', value: `[${current.name}](${current.url}) — ${current.formattedDuration}` });

      if (upcoming.length > 0) {
        embed.addFields({
          name: '📋 Up Next',
          value: upcoming.map((s, i) => `**${i + 1}.** [${s.name}](${s.url}) — ${s.formattedDuration}`).join('\n'),
        });
      }

      embed.addFields({ name: 'Total Songs', value: `${queue.songs.length}`, inline: true });

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[queue]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not fetch the queue.')] });
    }
  },
};
