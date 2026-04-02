const { EmbedBuilder, AttachmentBuilder, PermissionFlagsBits } = require('discord.js');
const Ticket = require('../../models/Ticket');
const config = require('../../config');

module.exports = {
  name: 'transcript',
  description: 'Save a transcript of the current ticket and close it',
  usage: '!transcript',
  category: 'Tickets',
  async execute(message, args, client) {
    try {
      const ticket = await Ticket.findOne({ guildId: message.guild.id, channelId: message.channel.id, open: true });
      if (!ticket) return message.reply({ embeds: [errEmbed('This is not an open ticket channel.')] });

      const isMod = message.member.permissions.has(PermissionFlagsBits.ManageChannels);
      if (ticket.userId !== message.author.id && !isMod) return message.reply({ embeds: [errEmbed('You cannot transcript this ticket.')] });

      const messages = await message.channel.messages.fetch({ limit: 100 });
      const sorted = [...messages.values()].reverse();
      const lines = sorted.map((m) => `[${new Date(m.createdTimestamp).toISOString()}] ${m.author.tag}: ${m.content || '[embed/attachment]'}`);
      const text = lines.join('\n');

      const attachment = new AttachmentBuilder(Buffer.from(text, 'utf-8'), { name: `transcript-ticket-${ticket.ticketNumber}.txt` });

      try {
        const owner = await client.users.fetch(ticket.userId);
        const dm = new EmbedBuilder()
          .setColor(config.embedColor)
          .setTitle(`📄 Ticket #${ticket.ticketNumber} Transcript`)
          .setDescription(`Your ticket in **${message.guild.name}** has been closed.`)
          .setTimestamp();
        await owner.send({ embeds: [dm], files: [attachment] }).catch(() => {});
      } catch (_) {}

      ticket.open = false;
      await ticket.save();

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription('📄 Transcript saved and sent to the ticket creator. Closing in 5 seconds.')
        .setTimestamp();
      await message.channel.send({ embeds: [embed] });
      setTimeout(() => message.channel.delete().catch(() => {}), 5000);
    } catch (err) {
      console.error('[transcript]', err);
      await message.reply({ embeds: [errEmbed('Failed to create transcript.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
