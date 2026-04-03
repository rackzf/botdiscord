const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Giveaway = require('../../models/Giveaway');
const endGiveaway = require('../../utils/endGiveaway');
const config = require('../../config');

module.exports = {
  name: 'gend',
  description: 'End a giveaway early',
  usage: '!gend <message ID>',
  category: 'Giveaways',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ You need **Manage Server** permission.')] });
      }

      const messageId = args[0];
      if (!messageId) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Provide the giveaway message ID. Usage: `!gend <message ID>`')] });
      }

      const giveaway = await Giveaway.findOne({ messageId, guildId: message.guild.id });
      if (!giveaway) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ No giveaway found with that message ID.')] });
      }

      if (giveaway.ended) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('⚠️ That giveaway has already ended.')] });
      }

      await endGiveaway(client, giveaway._id);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription('✅ Giveaway ended!')] });
    } catch (err) {
      console.error('[gend]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Failed to end giveaway.')] });
    }
  },
};
