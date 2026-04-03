const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'guess',
  description: 'Guess a number between 1 and 100',
  usage: '!guess',
  category: 'Games',
  async execute(message, args, client) {
    try {
      const number = Math.floor(Math.random() * 100) + 1;
      let attempts = 0;
      const maxAttempts = 7;

      const startEmbed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🔢 Guess the Number!')
        .setDescription(`I'm thinking of a number between **1 and 100**.\nYou have **${maxAttempts} attempts**. Reply with your guess!`);

      await message.reply({ embeds: [startEmbed] });

      const filter = (m) => m.author.id === message.author.id && !isNaN(m.content.trim());

      while (attempts < maxAttempts) {
        const collected = await message.channel.awaitMessages({ filter, max: 1, time: 20000 }).catch(() => null);
        if (!collected || collected.size === 0) {
          return message.channel.send({
            embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`⏰ Time's up! The number was **${number}**.`)],
          });
        }

        const guess = parseInt(collected.first().content.trim());
        attempts++;

        if (guess === number) {
          return message.channel.send({
            embeds: [
              new EmbedBuilder()
                .setColor(config.successColor)
                .setTitle('🎉 Correct!')
                .setDescription(`You guessed **${number}** in **${attempts}** attempt${attempts !== 1 ? 's' : ''}!`),
            ],
          });
        }

        const remaining = maxAttempts - attempts;
        const hint = guess < number ? '📈 Too low!' : '📉 Too high!';

        if (remaining === 0) break;

        await message.channel.send({
          embeds: [
            new EmbedBuilder()
              .setColor(config.warnColor)
              .setDescription(`${hint} **${remaining}** attempt${remaining !== 1 ? 's' : ''} left.`),
          ],
        });
      }

      return message.channel.send({
        embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`💀 Out of attempts! The number was **${number}**.`)],
      });
    } catch (err) {
      console.error('[guess]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Game failed.')] });
    }
  },
};
