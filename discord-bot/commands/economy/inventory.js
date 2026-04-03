const { EmbedBuilder } = require('discord.js');
const UserInventory = require('../../models/UserInventory');
const config = require('../../config');

module.exports = {
  name: 'inventory',
  description: 'View your item inventory',
  usage: '!inventory [@user]',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const target = message.mentions.users.first() || message.author;
      const inv = await UserInventory.findOne({ userId: target.id, guildId: message.guild.id });

      if (!inv || !inv.items.length) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription(`📦 **${target.username}** has no items yet. Use \`!shop\` and \`!buy\` to get started!`)],
        });
      }

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`🎒 ${target.username}'s Inventory`)
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setDescription(inv.items.map((i) => `${i.name} — **x${i.amount}**`).join('\n'))
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[inventory]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not fetch inventory.')] });
    }
  },
};
