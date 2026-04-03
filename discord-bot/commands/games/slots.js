const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

const SYMBOLS = ['🍒', '🍋', '🍊', '🍇', '⭐', '💎', '7️⃣'];
const PAYOUTS = {
  '💎💎💎': 10,
  '7️⃣7️⃣7️⃣': 7,
  '⭐⭐⭐': 5,
  '🍇🍇🍇': 4,
  '🍊🍊🍊': 3,
  '🍋🍋🍋': 2,
  '🍒🍒🍒': 2,
};

module.exports = {
  name: 'slots',
  description: 'Spin the slot machine and win coins',
  usage: '!slots <bet>',
  category: 'Games',
  async execute(message, args, client) {
    try {
      const bet = parseInt(args[0]);
      if (!bet || bet < 10) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Enter a valid bet of at least **10 coins**.')] });
      }

      let eco = await Economy.findOne({ userId: message.author.id, guildId: message.guild.id });
      if (!eco) eco = new Economy({ userId: message.author.id, guildId: message.guild.id });

      if (eco.balance < bet) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ You only have **${eco.balance}** coins.`)] });
      }

      const spin = () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      const reels = [spin(), spin(), spin()];
      const key = reels.join('');

      eco.balance -= bet;
      let resultText = '❌ No match. Better luck next time!';

      const multiplier = PAYOUTS[key];
      if (multiplier) {
        const winnings = bet * multiplier;
        eco.balance += winnings;
        resultText = `✅ **JACKPOT!** You won **${winnings} coins** (${multiplier}x)!`;
      } else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
        const partial = Math.floor(bet * 0.5);
        eco.balance += partial;
        resultText = `🔶 Partial match! You won **${partial} coins** back.`;
      }

      await eco.save();

      const embed = new EmbedBuilder()
        .setColor(multiplier ? config.successColor : config.warnColor)
        .setTitle('🎰 Slot Machine')
        .setDescription(`[ ${reels.join(' | ')} ]\n\n${resultText}`)
        .addFields({ name: 'Balance', value: `${eco.balance} coins` })
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[slots]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Slot machine broke!')] });
    }
  },
};
