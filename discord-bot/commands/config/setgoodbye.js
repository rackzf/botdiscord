const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'setgoodbye',
  description: 'Set the goodbye channel and message. Variables: {user} {username} {server}',
  usage: '!setgoodbye #channel [message]',
  category: 'Config',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }
      const channel = message.mentions.channels.first();
      if (!channel) return message.reply({ embeds: [errEmbed('Please mention a channel.')] });

      const customMsg = args.slice(1).join(' ') || null;
      const update = { goodbyeChannelId: channel.id };
      if (customMsg) update.goodbyeMessage = customMsg;

      await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, update, { upsert: true, new: true });

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ Goodbye channel set to <#${channel.id}>.${customMsg ? `\n**Message:** ${customMsg}` : ''}`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[setgoodbye]', err);
      await message.reply({ embeds: [errEmbed('Failed to set goodbye channel.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
