const { EmbedBuilder } = require('discord.js');
const Guild = require('../models/Guild');
const GuildConfig = require('../models/GuildConfig');
const config = require('../config');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    try {
      // ── Standard join log ──
      const guildData = await Guild.findOne({ guildId: member.guild.id });
      if (guildData?.logChannelId) {
        const logChannel = member.guild.channels.cache.get(guildData.logChannelId);
        if (logChannel) {
          const embed = new EmbedBuilder()
            .setColor(config.successColor)
            .setTitle('📥 Member Joined')
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .addFields(
              { name: 'User', value: `${member.user.tag} (<@${member.user.id}>)`, inline: true },
              { name: 'Account Created', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
              { name: 'Member Count', value: `${member.guild.memberCount}`, inline: true }
            )
            .setTimestamp();
          await logChannel.send({ embeds: [embed] }).catch(() => {});
        }
      }

      const gcfg = await GuildConfig.findOne({ guildId: member.guild.id });
      if (!gcfg) return;

      // ── Auto Role ──
      if (gcfg.autoRoleId) {
        const role = member.guild.roles.cache.get(gcfg.autoRoleId);
        if (role) await member.roles.add(role).catch(() => {});
      }

      // ── Welcome Message ──
      if (gcfg.welcomeChannelId) {
        const channel = member.guild.channels.cache.get(gcfg.welcomeChannelId);
        if (channel) {
          const msg = gcfg.welcomeMessage
            .replace('{user}', `<@${member.user.id}>`)
            .replace('{username}', member.user.username)
            .replace('{server}', member.guild.name)
            .replace('{count}', member.guild.memberCount);

          const embed = new EmbedBuilder()
            .setColor(config.successColor)
            .setTitle(`👋 Welcome to ${member.guild.name}!`)
            .setDescription(msg)
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .setTimestamp();
          await channel.send({ embeds: [embed] }).catch(() => {});
        }
      }
    } catch (err) {
      console.error('[guildMemberAdd]', err);
    }
  },
};
