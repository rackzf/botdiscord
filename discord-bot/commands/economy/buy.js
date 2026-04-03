const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const UserInventory = require('../../models/UserInventory');
const config = require('../../config');

module.exports = {
  name: 'buy',
  description: 'Buy an item from the shop',
  usage: '!buy <item name>',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      if (!args.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Usage: `!buy <item name>`. See `!shop` for items.')] });
      }

      const query = args.join(' ').toLowerCase();
      const item = config.shopItems.find((i) => i.name.toLowerCase().includes(query) || i.id.toLowerCase() === query);

      if (!item) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Item not found. Use `!shop` to see available items.')] });
      }

      let eco = await Economy.findOne({ userId: message.author.id, guildId: message.guild.id });
      if (!eco) eco = new Economy({ userId: message.author.id, guildId: message.guild.id });

      if (eco.balance < item.price) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ You need **${item.price.toLocaleString()} coins** but only have **${eco.balance.toLocaleString()}**.`)],
        });
      }

      eco.balance -= item.price;
      await eco.save();

      let inv = await UserInventory.findOne({ userId: message.author.id, guildId: message.guild.id });
      if (!inv) inv = new UserInventory({ userId: message.author.id, guildId: message.guild.id, items: [] });

      const existing = inv.items.find((i) => i.itemId === item.id);
      if (existing) {
        existing.amount += 1;
      } else {
        inv.items.push({ itemId: item.id, name: item.name, amount: 1 });
      }
      await inv.save();

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('✅ Purchase Successful!')
        .addFields(
          { name: 'Item', value: item.name, inline: true },
          { name: 'Cost', value: `${item.price.toLocaleString()} coins`, inline: true },
          { name: 'Remaining Balance', value: `${eco.balance.toLocaleString()} coins`, inline: true },
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[buy]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Purchase failed.')] });
    }
  },
};
