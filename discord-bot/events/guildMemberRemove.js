const { EmbedBuilder } = require('discord.js');
const Guild = require('../models/Guild');
const GuildConfig = require('../models/GuildConfig');
const config = require('../config');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member, client) {
    try {
      // ── Standard leave log ──
      const guildData = await Guild.findOne({ guildId: member.guild.id });
      if (guildData?.logChannelId) {
        const logChannel = member.guild.channels.cache.get(guildData.logChannelId);
        if (logChannel) {
          const embed = new EmbedBuilder()
            .setColor(config.errorColor)
            .setTitle('📤 Member Left')
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .addFields(
              { name: 'User', value: `${member.user.tag} (<@${member.user.id}>)`, inline: true },
              { name: 'Joined At', value: member.joinedAt ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'Unknown', inline: true },
              { name: 'Member Count', value: `${member.guild.memberCount}`, inline: true }
            )
            .setTimestamp();
          await logChannel.send({ embeds: [embed] }).catch(() => {});
        }
      }

      const gcfg = await GuildConfig.findOne({ guildId: member.guild.id });
      if (!gcfg?.goodbyeChannelId) return;

      // ── Goodbye Message ──
      const channel = member.guild.channels.cache.get(gcfg.goodbyeChannelId);
      if (!channel) return;

      const msg = gcfg.goodbyeMessage
        .replace('{user}', member.user.tag)
        .replace('{username}', member.user.username)
        .replace('{server}', member.guild.name);

      const embed = new EmbedBuilder()
        .setColor(config.errorColor)
        .setTitle('👋 Goodbye!')
        .setDescription(msg)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setTimestamp();

      await channel.send({ embeds: [embed] }).catch(() => {});
    } catch (err) {
      console.error('[guildMemberRemove]', err);
    }
  },
};
