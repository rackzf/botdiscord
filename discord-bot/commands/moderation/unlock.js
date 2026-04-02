const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'unlock',
  description: 'Unlock a channel so members can send messages again',
  usage: '!unlock [#channel]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Channels** permission.')] });
      }
      const channel = message.mentions.channels.first() || message.channel;
      await channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: null });
      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`🔓 <#${channel.id}> has been **unlocked**.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[unlock]', err);
      await message.reply({ embeds: [errEmbed('Failed to unlock the channel.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
