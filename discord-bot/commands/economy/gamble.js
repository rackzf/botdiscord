const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

module.exports = {
  name: 'gamble',
  description: 'Gamble coins for a chance to win big (40% win rate)',
  usage: '!gamble <amount|all>',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const data = await Economy.findOneAndUpdate(
        { guildId: message.guild.id, userId: message.author.id },
        {},
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      let bet = args[0]?.toLowerCase() === 'all' ? data.balance : parseInt(args[0]);
      if (isNaN(bet) || bet <= 0) return message.reply({ embeds: [errEmbed('Enter a valid amount or `all`.')] });
      if (data.balance < bet) return message.reply({ embeds: [errEmbed(`You only have 🪙 **${data.balance}** coins.`)] });

      const roll = Math.random();
      let won = false, multiplier = 0, desc = '';

      if (roll < 0.05) { multiplier = 5; won = true; desc = '💎 **JACKPOT!** 5x payout!'; }
      else if (roll < 0.15) { multiplier = 3; won = true; desc = '🎰 **Big Win!** 3x payout!'; }
      else if (roll < 0.40) { multiplier = 2; won = true; desc = '✅ **Win!** 2x payout!'; }
      else { won = false; desc = '❌ **Lost!** Better luck next time.'; }

      if (won) { data.balance += bet * (multiplier - 1); }
      else { data.balance -= bet; }
      await data.save();

      const embed = new EmbedBuilder()
        .setColor(won ? config.successColor : config.errorColor)
        .setTitle('🎰 Gamble')
        .setDescription(desc)
        .addFields(
          { name: 'Bet', value: `🪙 ${bet.toLocaleString()}`, inline: true },
          { name: won ? 'Won' : 'Lost', value: `🪙 ${(won ? bet * (multiplier - 1) : bet).toLocaleString()}`, inline: true },
          { name: 'Balance', value: `🪙 ${data.balance.toLocaleString()}`, inline: true }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[gamble]', err);
      await message.reply({ embeds: [errEmbed('Failed to process gamble.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
