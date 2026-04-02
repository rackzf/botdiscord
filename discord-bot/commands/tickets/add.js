const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Ticket = require('../../models/Ticket');
const config = require('../../config');

module.exports = {
  name: 'add',
  description: 'Add a user to the current ticket',
  usage: '!add @user',
  category: 'Tickets',
  async execute(message, args, client) {
    try {
      const ticket = await Ticket.findOne({ guildId: message.guild.id, channelId: message.channel.id, open: true });
      if (!ticket) return message.reply({ embeds: [errEmbed('This is not an open ticket channel.')] });

      const isMod = message.member.permissions.has(PermissionFlagsBits.ManageChannels);
      if (ticket.userId !== message.author.id && !isMod) return message.reply({ embeds: [errEmbed('You cannot modify this ticket.')] });

      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errEmbed('Please mention a valid member.')] });

      await message.channel.permissionOverwrites.edit(target, { ViewChannel: true, SendMessages: true });

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ <@${target.id}> has been added to the ticket.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[add]', err);
      await message.reply({ embeds: [errEmbed('Failed to add user to ticket.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
