const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

module.exports = {
  name: 'weekly',
  description: 'Claim your weekly coin bonus (7-day cooldown)',
  usage: '!weekly',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const data = await Economy.findOneAndUpdate(
        { guildId: message.guild.id, userId: message.author.id },
        {},
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const now = new Date();
      const cooldown = 7 * 24 * 60 * 60 * 1000;
      if (data.lastWeekly) {
        const diff = now - data.lastWeekly;
        if (diff < cooldown) {
          const rem = cooldown - diff;
          const days = Math.floor(rem / 86400000);
          const hours = Math.floor((rem % 86400000) / 3600000);
          return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription(`⏰ Come back in **${days}d ${hours}h** for your weekly reward.`)] });
        }
      }

      const amount = 500;
      data.balance += amount;
      data.lastWeekly = now;
      await data.save();

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('📅 Weekly Reward!')
        .addFields(
          { name: 'Reward', value: `🪙 +**${amount}**`, inline: true },
          { name: 'New Balance', value: `🪙 **${data.balance.toLocaleString()}**`, inline: true }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[weekly]', err);
      await message.reply({ content: '❌ Failed to claim weekly.' });
    }
  },
};
