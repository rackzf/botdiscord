const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Giveaway = require('../../models/Giveaway');
const config = require('../../config');

module.exports = {
  name: 'greroll',
  description: 'Reroll a giveaway winner',
  usage: '!greroll <message ID>',
  category: 'Giveaways',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ You need **Manage Server** permission.')] });
      }

      const messageId = args[0];
      if (!messageId) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Provide the giveaway message ID. Usage: `!greroll <message ID>`')] });
      }

      const giveaway = await Giveaway.findOne({ messageId, guildId: message.guild.id });
      if (!giveaway || !giveaway.ended) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Giveaway not found or not ended yet.')] });
      }

      const entries = [...giveaway.entries];
      if (!entries.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ No entries to reroll from.')] });
      }

      const winnerCount = Math.min(giveaway.winnerCount, entries.length);
      const newWinners = [];
      for (let i = 0; i < winnerCount; i++) {
        const idx = Math.floor(Math.random() * entries.length);
        newWinners.push(entries.splice(idx, 1)[0]);
      }

      giveaway.winners = newWinners;
      await giveaway.save();

      const mentions = newWinners.map((w) => `<@${w}>`).join(', ');
      await message.channel.send({
        content: `🎉 Reroll! New winner${newWinners.length !== 1 ? 's' : ''}: ${mentions}! Congrats on winning **${giveaway.prize}**!`,
        embeds: [
          new EmbedBuilder()
            .setColor(config.embedColor)
            .setTitle('🎊 Giveaway Rerolled!')
            .addFields(
              { name: 'Prize', value: giveaway.prize },
              { name: `New Winner${newWinners.length !== 1 ? 's' : ''}`, value: mentions },
            )
            .setTimestamp(),
        ],
      });
    } catch (err) {
      console.error('[greroll]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Failed to reroll.')] });
    }
  },
};
