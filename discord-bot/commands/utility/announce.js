const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'announce',
  description: 'Send an announcement embed to a channel',
  usage: '!announce #channel <message>',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }
      const channel = message.mentions.channels.first();
      if (!channel) return message.reply({ embeds: [errEmbed('Mention a target channel.')] });

      const text = args.slice(1).join(' ');
      if (!text) return message.reply({ embeds: [errEmbed('Provide a message to announce.')] });

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('📢 Announcement')
        .setDescription(text)
        .setFooter({ text: `Announced by ${message.author.tag}` })
        .setTimestamp();

      await channel.send({ embeds: [embed] });
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription(`✅ Announcement sent to <#${channel.id}>.`)] });
    } catch (err) {
      console.error('[announce]', err);
      await message.reply({ embeds: [errEmbed('Failed to send announcement.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
