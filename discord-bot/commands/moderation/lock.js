const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'lock',
  description: 'Lock a channel so members cannot send messages',
  usage: '!lock [#channel]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Channels** permission.')] });
      }
      const channel = message.mentions.channels.first() || message.channel;
      await channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
      const embed = new EmbedBuilder()
        .setColor(config.errorColor)
        .setDescription(`🔒 <#${channel.id}> has been **locked**.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[lock]', err);
      await message.reply({ embeds: [errEmbed('Failed to lock the channel.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
