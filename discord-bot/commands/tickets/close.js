const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Ticket = require('../../models/Ticket');
const config = require('../../config');

module.exports = {
  name: 'close',
  description: 'Close the current ticket channel',
  usage: '!close',
  category: 'Tickets',
  async execute(message, args, client) {
    try {
      const ticket = await Ticket.findOne({ guildId: message.guild.id, channelId: message.channel.id, open: true });
      if (!ticket) return message.reply({ embeds: [errEmbed('This is not an open ticket channel.')] });

      const isOwner = ticket.userId === message.author.id;
      const isMod = message.member.permissions.has(PermissionFlagsBits.ManageChannels);
      if (!isOwner && !isMod) return message.reply({ embeds: [errEmbed('You cannot close this ticket.')] });

      ticket.open = false;
      await ticket.save();

      const embed = new EmbedBuilder()
        .setColor(config.errorColor)
        .setDescription(`🔒 Ticket closed by **${message.author.tag}**. This channel will be deleted in 5 seconds.`)
        .setTimestamp();
      await message.channel.send({ embeds: [embed] });
      setTimeout(() => message.channel.delete().catch(() => {}), 5000);
    } catch (err) {
      console.error('[close]', err);
      await message.reply({ embeds: [errEmbed('Failed to close ticket.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
