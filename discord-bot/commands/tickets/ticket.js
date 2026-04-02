const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const Ticket = require('../../models/Ticket');
const config = require('../../config');

module.exports = {
  name: 'ticket',
  description: 'Create a support ticket',
  usage: '!ticket [reason]',
  category: 'Tickets',
  async execute(message, args, client) {
    try {
      const existing = await Ticket.findOne({ guildId: message.guild.id, userId: message.author.id, open: true });
      if (existing) {
        return message.reply({ embeds: [errEmbed(`You already have an open ticket: <#${existing.channelId}>`)] });
      }

      const gcfg = await GuildConfig.findOneAndUpdate(
        { guildId: message.guild.id },
        { $inc: { ticketCount: 1 } },
        { upsert: true, new: true }
      );

      const ticketNumber = gcfg.ticketCount;
      const reason = args.join(' ') || 'No reason provided';

      const channelOptions = {
        name: `ticket-${ticketNumber}-${message.author.username}`,
        type: ChannelType.GuildText,
        permissionOverwrites: [
          { id: message.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
          { id: message.author.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
          { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] },
        ],
      };
      if (gcfg.ticketCategoryId) channelOptions.parent = gcfg.ticketCategoryId;

      const channel = await message.guild.channels.create(channelOptions);

      await Ticket.create({ guildId: message.guild.id, channelId: channel.id, userId: message.author.id, ticketNumber });

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`🎟️ Ticket #${ticketNumber}`)
        .setDescription(`Hello <@${message.author.id}>! Support will be with you shortly.\n\n**Reason:** ${reason}\n\nUse \`!close\` to close this ticket.`)
        .setTimestamp();
      await channel.send({ embeds: [embed] });

      await message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription(`✅ Ticket created: <#${channel.id}>`)] });
    } catch (err) {
      console.error('[ticket]', err);
      await message.reply({ embeds: [errEmbed('Failed to create ticket.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
