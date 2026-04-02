const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'ping',
  description: 'Check bot latency and API ping',
  usage: '!ping',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const sent = await message.reply({ embeds: [new EmbedBuilder().setColor(config.embedColor).setDescription('🏓 Pinging...')] });
      const latency = sent.createdTimestamp - message.createdTimestamp;
      const apiLatency = Math.round(client.ws.ping);

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('🏓 Pong!')
        .addFields(
          { name: 'Message Latency', value: `${latency}ms`, inline: true },
          { name: 'API Latency', value: `${apiLatency}ms`, inline: true }
        )
        .setTimestamp();

      await sent.edit({ embeds: [embed] });
    } catch (err) {
      console.error('[ping]', err);
    }
  },
};
