const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'nowplaying',
  description: 'Show the currently playing song',
  usage: '!nowplaying',
  category: 'Music',
  async execute(message, args, client) {
    try {
      const queue = client.distube.getQueue(message.guildId);
      if (!queue || !queue.songs.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('📭 Nothing is playing right now.')] });
      }

      const song = queue.songs[0];
      const elapsed = Math.floor(queue.currentTime);
      const total = song.duration;
      const bar = Math.min(20, Math.floor((elapsed / total) * 20));
      const progressBar = '▬'.repeat(bar) + '🔘' + '▬'.repeat(20 - bar);

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🎵 Now Playing')
        .setDescription(`**[${song.name}](${song.url})**`)
        .setThumbnail(song.thumbnail ?? null)
        .addFields(
          { name: 'Duration', value: `\`${progressBar}\`\n${new Date(elapsed * 1000).toISOString().substr(11, 8)} / ${song.formattedDuration}` },
          { name: 'Requested by', value: song.user?.tag ?? 'Unknown', inline: true },
          { name: 'Queue', value: `${queue.songs.length} song${queue.songs.length !== 1 ? 's' : ''}`, inline: true },
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[nowplaying]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not fetch the current song.')] });
    }
  },
};
