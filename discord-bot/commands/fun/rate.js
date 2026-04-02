const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'rate',
  description: 'Rate anything out of 10',
  usage: '!rate <thing>',
  category: 'Fun',
  async execute(message, args, client) {
    try {
      const thing = args.join(' ');
      if (!thing) return message.reply({ embeds: [errEmbed('What should I rate?')] });

      const score = Math.floor(Math.random() * 11);
      const bars = '█'.repeat(score) + '░'.repeat(10 - score);

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('⭐ Rating')
        .addFields(
          { name: 'Subject', value: thing },
          { name: 'Score', value: `\`${bars}\` **${score}/10**` }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[rate]', err);
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
