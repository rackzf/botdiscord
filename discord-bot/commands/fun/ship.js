const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'ship',
  description: 'Check the compatibility between two users',
  usage: '!ship @user1 @user2',
  category: 'Fun',
  async execute(message, args, client) {
    try {
      const users = message.mentions.users;
      if (users.size < 2) return message.reply({ embeds: [errEmbed('Mention two users to ship.')] });

      const [u1, u2] = [...users.values()];
      const seed = (parseInt(u1.id.slice(-4), 16) + parseInt(u2.id.slice(-4), 16)) % 101;
      const pct = seed;
      const bars = '💗'.repeat(Math.floor(pct / 10)) + '🖤'.repeat(10 - Math.floor(pct / 10));

      let verdict;
      if (pct >= 90) verdict = '💞 Soulmates!';
      else if (pct >= 70) verdict = '💕 Great match!';
      else if (pct >= 50) verdict = '❤️ Pretty good!';
      else if (pct >= 30) verdict = '💛 Just friends...';
      else verdict = '💔 Not compatible.';

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`💘 Ship — ${u1.username} & ${u2.username}`)
        .setDescription(`${bars}\n\n**${pct}%** — ${verdict}`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[ship]', err);
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
