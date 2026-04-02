const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

module.exports = {
  name: 'daily',
  description: 'Claim your daily coin reward',
  usage: '!daily',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const data = await Economy.findOneAndUpdate(
        { guildId: message.guild.id, userId: message.author.id },
        {},
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const now = new Date();
      const lastDaily = data.lastDaily;

      if (lastDaily) {
        const diff = now - lastDaily;
        const cooldown = 24 * 60 * 60 * 1000;
        if (diff < cooldown) {
          const remaining = cooldown - diff;
          const hours = Math.floor(remaining / 3600000);
          const minutes = Math.floor((remaining % 3600000) / 60000);
          const embed = new EmbedBuilder()
            .setColor(config.warnColor)
            .setDescription(`⏰ You already claimed your daily! Come back in **${hours}h ${minutes}m**.`);
          return message.reply({ embeds: [embed] });
        }
      }

      const amount = config.economyDailyAmount;
      data.balance += amount;
      data.lastDaily = now;
      await data.save();

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('🎁 Daily Reward Claimed!')
        .addFields(
          { name: 'Reward', value: `🪙 +**${amount}** coins`, inline: true },
          { name: 'New Balance', value: `🪙 **${data.balance.toLocaleString()}**`, inline: true }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[daily]', err);
      await message.reply({ content: '❌ Failed to claim daily reward.' });
    }
  },
};
