const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'setlevelchannel',
  description: 'Set the channel for level-up announcements',
  usage: '!setlevelchannel [#channel | off]',
  category: 'Levels',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ You need **Manage Server** permission.')] });
      }

      let gcfg = await GuildConfig.findOne({ guildId: message.guild.id });
      if (!gcfg) gcfg = new GuildConfig({ guildId: message.guild.id });

      if (args[0]?.toLowerCase() === 'off') {
        gcfg.levelUpChannelId = null;
        await gcfg.save();
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription('✅ Level-up announcements disabled. They will now appear in the message channel.')] });
      }

      const channel = message.mentions.channels.first();
      if (!channel) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Mention a channel or use `off`. Usage: `!setlevelchannel #channel`')] });
      }

      gcfg.levelUpChannelId = channel.id;
      await gcfg.save();

      await message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription(`✅ Level-up announcements will now appear in <#${channel.id}>.`)] });
    } catch (err) {
      console.error('[setlevelchannel]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Failed to set level channel.')] });
    }
  },
};
