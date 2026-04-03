const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

function createDeck() {
  const suits = ['♠', '♥', '♦', '♣'];
  const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  return suits.flatMap((s) => values.map((v) => `${v}${s}`));
}

function cardValue(card) {
  const v = card.slice(0, -1);
  if (['J', 'Q', 'K'].includes(v)) return 10;
  if (v === 'A') return 11;
  return parseInt(v);
}

function handValue(hand) {
  let total = hand.reduce((s, c) => s + cardValue(c), 0);
  let aces = hand.filter((c) => c.startsWith('A')).length;
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

module.exports = {
  name: 'blackjack',
  description: 'Play blackjack against the dealer',
  usage: '!blackjack <bet>',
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

      const deck = createDeck().sort(() => Math.random() - 0.5);
      const playerHand = [deck.pop(), deck.pop()];
      const dealerHand = [deck.pop(), deck.pop()];

      eco.balance -= bet;
      await eco.save();

      const buildEmbed = (showDealer = false) =>
        new EmbedBuilder()
          .setColor(config.embedColor)
          .setTitle('🃏 Blackjack')
          .addFields(
            { name: `Your Hand (${handValue(playerHand)})`, value: playerHand.join(' '), inline: true },
            { name: `Dealer Hand (${showDealer ? handValue(dealerHand) : '?'})`, value: showDealer ? dealerHand.join(' ') : `${dealerHand[0]} 🂠`, inline: true },
          )
          .setDescription('Reply with `hit` or `stand` within 30 seconds.');

      const msg = await message.reply({ embeds: [buildEmbed()] });

      const filter = (m) => m.author.id === message.author.id && ['hit', 'stand'].includes(m.content.toLowerCase());
      let standing = false;

      while (!standing && handValue(playerHand) < 21) {
        const collected = await message.channel.awaitMessages({ filter, max: 1, time: 30000 }).catch(() => null);
        if (!collected || collected.size === 0) {
          await msg.edit({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`⏰ Time's up! You lose **${bet}** coins.`)] });
          return;
        }
        const choice = collected.first().content.toLowerCase();
        if (choice === 'hit') {
          playerHand.push(deck.pop());
        } else {
          standing = true;
        }
      }

      while (handValue(dealerHand) < 17) dealerHand.push(deck.pop());

      const pv = handValue(playerHand);
      const dv = handValue(dealerHand);
      let result, color;

      if (pv > 21) {
        result = `💀 Bust! You went over 21. Lost **${bet}** coins.`;
        color = config.errorColor;
      } else if (dv > 21 || pv > dv) {
        eco.balance += bet * 2;
        result = `✅ You win! Gained **${bet}** coins.`;
        color = config.successColor;
      } else if (pv === dv) {
        eco.balance += bet;
        result = `🤝 Push! Your bet was returned.`;
        color = config.warnColor;
      } else {
        result = `❌ Dealer wins. Lost **${bet}** coins.`;
        color = config.errorColor;
      }

      await eco.save();

      const finalEmbed = new EmbedBuilder()
        .setColor(color)
        .setTitle('🃏 Blackjack — Result')
        .addFields(
          { name: `Your Hand (${pv})`, value: playerHand.join(' '), inline: true },
          { name: `Dealer Hand (${dv})`, value: dealerHand.join(' '), inline: true },
        )
        .setDescription(result)
        .addFields({ name: 'Balance', value: `${eco.balance} coins` });

      await msg.edit({ embeds: [finalEmbed] });
    } catch (err) {
      console.error('[blackjack]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Blackjack crashed!')] });
    }
  },
};
