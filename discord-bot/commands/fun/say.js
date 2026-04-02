const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'say',
  description: 'Make the bot say something',
  usage: '!say <message>',
  category: 'Fun',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Messages** permission.')] });
      }
      const text = args.join(' ');
      if (!text) return message.reply({ embeds: [errEmbed('Provide a message to say.')] });

      await message.delete().catch(() => {});
      await message.channel.send({ content: text });
    } catch (err) {
      console.error('[say]', err);
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
