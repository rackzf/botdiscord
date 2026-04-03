const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'shop',
  description: 'Browse the item shop',
  usage: '!shop',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🛍️ Item Shop')
        .setDescription(
          config.shopItems.map((item, i) =>
            `**${i + 1}. ${item.name}** — **${item.price.toLocaleString()} coins**\n> ${item.description}`
          ).join('\n\n')
        )
        .setFooter({ text: 'Use !buy <item name> to purchase an item' })
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[shop]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not load shop.')] });
    }
  },
};
