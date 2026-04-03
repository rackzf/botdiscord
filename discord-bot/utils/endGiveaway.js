const { EmbedBuilder } = require('discord.js');
const Giveaway = require('../models/Giveaway');
const config = require('../config');

async function endGiveaway(client, giveawayId) {
  try {
    const giveaway = await Giveaway.findById(giveawayId);
    if (!giveaway || giveaway.ended) return;

    giveaway.ended = true;

    const entries = [...giveaway.entries];
    const winnerCount = Math.min(giveaway.winnerCount, entries.length);
    const winners = [];
    for (let i = 0; i < winnerCount; i++) {
      const idx = Math.floor(Math.random() * entries.length);
      winners.push(entries.splice(idx, 1)[0]);
    }
    giveaway.winners = winners;
    await giveaway.save();

    const channel = await client.channels.fetch(giveaway.channelId).catch(() => null);
    const message = channel ? await channel.messages.fetch(giveaway.messageId).catch(() => null) : null;

    const winnerMentions = winners.length > 0 ? winners.map((w) => `<@${w}>`).join(', ') : 'No entries';

    const embed = new EmbedBuilder()
      .setColor(config.embedColor)
      .setTitle('🎉 Giveaway Ended!')
      .addFields(
        { name: 'Prize', value: giveaway.prize },
        { name: `Winner${winners.length !== 1 ? 's' : ''}`, value: winnerMentions },
        { name: 'Hosted by', value: `<@${giveaway.hostedBy}>` },
      )
      .setTimestamp();

    if (message) await message.edit({ embeds: [embed], components: [] }).catch(() => {});
    if (channel) {
      await channel.send({
        content: winners.length > 0 ? `🎉 Congrats ${winnerMentions}! You won **${giveaway.prize}**!` : '😔 Nobody entered.',
        embeds: [embed],
      }).catch(() => {});
    }

    const idStr = giveawayId.toString();
    if (client.giveawayTimers.has(idStr)) {
      clearTimeout(client.giveawayTimers.get(idStr));
      client.giveawayTimers.delete(idStr);
    }
  } catch (err) {
    console.error('[endGiveaway]', err);
  }
}

module.exports = endGiveaway;
