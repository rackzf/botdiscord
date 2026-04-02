const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

module.exports = {
  name: 'leaderboard',
  description: 'View the top 10 richest members in this server',
  usage: '!leaderboard',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const top = await Economy.find({ guildId: message.guild.id }).sort({ balance: -1 }).limit(10);
      if (!top.length) return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('No economy data yet.')] });

      const medals = ['🥇', '🥈', '🥉'];
      let desc = '';
      for (let i = 0; i < top.length; i++) {
        const entry = top[i];
        let name = `Unknown User`;
        try {
          const user = await client.users.fetch(entry.userId);
          name = user.username;
        } catch (_) {}
        desc += `${medals[i] || `**${i + 1}.**`} **${name}** — 🪙 ${entry.balance.toLocaleString()}\n`;
      }

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`🏆 Leaderboard — ${message.guild.name}`)
        .setDescription(desc)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[leaderboard]', err);
      await message.reply({ content: '❌ Failed to fetch leaderboard.' });
    }
  },
};
