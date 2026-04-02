const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

module.exports = {
  name: 'balance',
  description: 'Check your coin balance',
  usage: '!balance [@user]',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const target = message.mentions.users.first() || message.author;

      const data = await Economy.findOneAndUpdate(
        { guildId: message.guild.id, userId: target.id },
        {},
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`💰 Balance — ${target.username}`)
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .addFields({ name: 'Coins', value: `🪙 **${data.balance.toLocaleString()}**` })
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[balance]', err);
      await message.reply({ content: '❌ Failed to fetch balance.' });
    }
  },
};
