const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

module.exports = {
  name: 'coinflip',
  description: 'Bet coins on a coin flip. Usage: !coinflip <heads|tails> <amount>',
  usage: '!coinflip <heads|tails> <amount>',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const choice = args[0]?.toLowerCase();
      const bet = parseInt(args[1]);

      if (!['heads', 'tails'].includes(choice)) {
        return message.reply({ embeds: [errorEmbed('Choose `heads` or `tails`. Example: `!coinflip heads 50`')] });
      }
      if (isNaN(bet) || bet <= 0) {
        return message.reply({ embeds: [errorEmbed('Please enter a valid bet amount.')] });
      }

      const data = await Economy.findOneAndUpdate(
        { guildId: message.guild.id, userId: message.author.id },
        {},
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      if (data.balance < bet) {
        return message.reply({ embeds: [errorEmbed(`You only have 🪙 **${data.balance}** coins.`)] });
      }

      const result = Math.random() < 0.5 ? 'heads' : 'tails';
      const won = result === choice;

      if (won) {
        data.balance += bet;
      } else {
        data.balance -= bet;
      }
      await data.save();

      const embed = new EmbedBuilder()
        .setColor(won ? config.successColor : config.errorColor)
        .setTitle(won ? '🎉 You Won!' : '💸 You Lost!')
        .addFields(
          { name: 'Coin landed on', value: `**${result.charAt(0).toUpperCase() + result.slice(1)}**`, inline: true },
          { name: 'Your choice', value: `**${choice.charAt(0).toUpperCase() + choice.slice(1)}**`, inline: true },
          { name: won ? 'Won' : 'Lost', value: `🪙 **${bet}**`, inline: true },
          { name: 'New Balance', value: `🪙 **${data.balance.toLocaleString()}**`, inline: true }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[coinflip]', err);
      await message.reply({ content: '❌ Failed to process coinflip.' });
    }
  },
};

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
