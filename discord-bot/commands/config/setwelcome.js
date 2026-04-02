const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'setwelcome',
  description: 'Set the welcome channel and message. Variables: {user} {username} {server} {count}',
  usage: '!setwelcome #channel [message]',
  category: 'Config',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }
      const channel = message.mentions.channels.first();
      if (!channel) return message.reply({ embeds: [errEmbed('Please mention a channel.')] });

      const customMsg = args.slice(1).join(' ') || null;
      const update = { welcomeChannelId: channel.id };
      if (customMsg) update.welcomeMessage = customMsg;

      await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, update, { upsert: true, new: true });

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ Welcome channel set to <#${channel.id}>.${customMsg ? `\n**Message:** ${customMsg}` : ''}`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[setwelcome]', err);
      await message.reply({ embeds: [errEmbed('Failed to set welcome channel.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
