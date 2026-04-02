const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'uptime',
  description: 'Show how long the bot has been running',
  usage: '!uptime',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const totalSeconds = Math.floor(process.uptime());
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🟢 Bot Uptime')
        .addFields(
          { name: 'Uptime', value: `${days}d ${hours}h ${minutes}m ${seconds}s`, inline: true },
          { name: 'API Latency', value: `${Math.round(client.ws.ping)}ms`, inline: true },
          { name: 'Memory Usage', value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`, inline: true }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[uptime]', err);
    }
  },
};
