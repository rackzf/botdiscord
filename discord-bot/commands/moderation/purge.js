const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'purge',
  description: 'Bulk delete messages (1–100). Optionally filter by a user.',
  usage: '!purge <amount> [@user]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Messages** permission.')] });
      }
      const amount = parseInt(args[0]);
      if (isNaN(amount) || amount < 1 || amount > 100) {
        return message.reply({ embeds: [errEmbed('Please specify a number between 1 and 100.')] });
      }

      const target = message.mentions.users.first();
      let messages = await message.channel.messages.fetch({ limit: amount + 1 });

      // Filter out the command message itself
      messages = messages.filter((m) => m.id !== message.id);
      if (target) messages = messages.filter((m) => m.author.id === target.id);
      messages = messages.first(amount);

      const deleted = await message.channel.bulkDelete(messages, true);

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`🗑️ Deleted **${deleted.size}** message(s)${target ? ` from **${target.tag}**` : ''}.`)
        .setTimestamp();

      const reply = await message.channel.send({ embeds: [embed] });
      setTimeout(() => reply.delete().catch(() => {}), 4000);
      await message.delete().catch(() => {});
    } catch (err) {
      console.error('[purge]', err);
      await message.reply({ embeds: [errEmbed('Failed to purge messages. Messages older than 14 days cannot be bulk deleted.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
