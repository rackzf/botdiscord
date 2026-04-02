const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

module.exports = {
  name: 'rob',
  description: 'Attempt to rob another user (40% success rate)',
  usage: '!rob @user',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const target = message.mentions.users.first();
      if (!target || target.bot) return message.reply({ embeds: [errEmbed('Mention a valid user to rob.')] });
      if (target.id === message.author.id) return message.reply({ embeds: [errEmbed("You can't rob yourself.")] });

      const [robberData, victimData] = await Promise.all([
        Economy.findOneAndUpdate({ guildId: message.guild.id, userId: message.author.id }, {}, { upsert: true, new: true, setDefaultsOnInsert: true }),
        Economy.findOneAndUpdate({ guildId: message.guild.id, userId: target.id }, {}, { upsert: true, new: true, setDefaultsOnInsert: true }),
      ]);

      if (victimData.balance < 10) return message.reply({ embeds: [errEmbed(`**${target.username}** doesn't have enough coins to rob.`)] });
      if (robberData.balance < 50) return message.reply({ embeds: [errEmbed('You need at least 🪙 50 coins to attempt a rob.')] });

      const success = Math.random() < 0.40;

      if (success) {
        const amount = Math.floor(victimData.balance * (0.1 + Math.random() * 0.2));
        robberData.balance += amount;
        victimData.balance -= amount;
        await robberData.save();
        await victimData.save();

        const embed = new EmbedBuilder()
          .setColor(config.successColor)
          .setTitle('🦹 Robbery Successful!')
          .setDescription(`You stole 🪙 **${amount}** coins from **${target.username}**!`)
          .addFields({ name: 'Your Balance', value: `🪙 ${robberData.balance.toLocaleString()}` })
          .setTimestamp();
        return await message.reply({ embeds: [embed] });
      } else {
        const fine = Math.floor(robberData.balance * 0.10);
        robberData.balance -= fine;
        await robberData.save();

        const embed = new EmbedBuilder()
          .setColor(config.errorColor)
          .setTitle('👮 Caught!')
          .setDescription(`You were caught robbing **${target.username}** and fined 🪙 **${fine}** coins.`)
          .addFields({ name: 'Your Balance', value: `🪙 ${robberData.balance.toLocaleString()}` })
          .setTimestamp();
        return await message.reply({ embeds: [embed] });
      }
    } catch (err) {
      console.error('[rob]', err);
      await message.reply({ embeds: [errEmbed('Failed to process rob.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
