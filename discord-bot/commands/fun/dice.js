const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'dice',
  description: 'Roll a dice. Optionally set sides (default: 6)',
  usage: '!dice [sides]',
  category: 'Fun',
  async execute(message, args, client) {
    try {
      const sides = parseInt(args[0]) || 6;
      if (sides < 2 || sides > 1000) return message.reply({ embeds: [errEmbed('Sides must be between 2 and 1000.')] });

      const roll = Math.floor(Math.random() * sides) + 1;
      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`🎲 Dice Roll (d${sides})`)
        .setDescription(`You rolled a **${roll}**!`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[dice]', err);
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
