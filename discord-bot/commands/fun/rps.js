const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

const choices = { rock: '🪨', paper: '📄', scissors: '✂️' };

module.exports = {
  name: 'rps',
  description: 'Play Rock, Paper, Scissors against the bot',
  usage: '!rps <rock|paper|scissors>',
  category: 'Fun',
  async execute(message, args, client) {
    try {
      const player = args[0]?.toLowerCase();
      if (!choices[player]) return message.reply({ embeds: [errEmbed('Choose `rock`, `paper`, or `scissors`.')] });

      const keys = Object.keys(choices);
      const bot = keys[Math.floor(Math.random() * keys.length)];

      let result;
      if (player === bot) result = '🤝 **Tie!**';
      else if ((player === 'rock' && bot === 'scissors') || (player === 'paper' && bot === 'rock') || (player === 'scissors' && bot === 'paper')) {
        result = '🎉 **You Win!**';
      } else {
        result = '❌ **You Lose!**';
      }

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('✂️ Rock, Paper, Scissors')
        .addFields(
          { name: 'Your Choice', value: `${choices[player]} ${player}`, inline: true },
          { name: "Bot's Choice", value: `${choices[bot]} ${bot}`, inline: true },
          { name: 'Result', value: result }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[rps]', err);
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
