const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

module.exports = {
  name: 'pay',
  description: 'Send coins to another user',
  usage: '!pay @user <amount>',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const target = message.mentions.users.first();
      const amount = parseInt(args[1]);
      if (!target || target.bot) return message.reply({ embeds: [errEmbed('Mention a valid user.')] });
      if (target.id === message.author.id) return message.reply({ embeds: [errEmbed("You can't pay yourself.")] });
      if (isNaN(amount) || amount <= 0) return message.reply({ embeds: [errEmbed('Enter a valid amount.')] });

      const sender = await Economy.findOneAndUpdate(
        { guildId: message.guild.id, userId: message.author.id },
        {},
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      if (sender.balance < amount) return message.reply({ embeds: [errEmbed(`You only have 🪙 **${sender.balance}** coins.`)] });

      const receiver = await Economy.findOneAndUpdate(
        { guildId: message.guild.id, userId: target.id },
        {},
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      sender.balance -= amount;
      receiver.balance += amount;
      await sender.save();
      await receiver.save();

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('💸 Payment Sent')
        .addFields(
          { name: 'From', value: `${message.author.tag}`, inline: true },
          { name: 'To', value: `${target.tag}`, inline: true },
          { name: 'Amount', value: `🪙 **${amount.toLocaleString()}**`, inline: true }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[pay]', err);
      await message.reply({ embeds: [errEmbed('Failed to process payment.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
