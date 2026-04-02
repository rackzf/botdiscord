const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

const POWERFUL_PERMS = [
  PermissionFlagsBits.Administrator,
  PermissionFlagsBits.ManageGuild,
  PermissionFlagsBits.ManageRoles,
  PermissionFlagsBits.ManageChannels,
  PermissionFlagsBits.ManageMessages,
  PermissionFlagsBits.ManageNicknames,
  PermissionFlagsBits.ManageWebhooks,
  PermissionFlagsBits.ManageEmojisAndStickers,
  PermissionFlagsBits.KickMembers,
  PermissionFlagsBits.BanMembers,
  PermissionFlagsBits.ModerateMembers,
  PermissionFlagsBits.MentionEveryone,
  PermissionFlagsBits.ViewAuditLog,
  PermissionFlagsBits.MuteMembers,
  PermissionFlagsBits.DeafenMembers,
  PermissionFlagsBits.MoveMembers,
];

module.exports = {
  name: 'fire',
  description: 'Remove all privileged roles (mod/admin permissions) from a member',
  usage: '!fire @user',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Only **Administrators** can use this command.')],
        });
      }

      const target = message.mentions.members.first();
      if (!target) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Please mention a valid member.')],
        });
      }

      if (target.id === message.author.id) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription("❌ You can't fire yourself.")],
        });
      }

      if (!target.manageable) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription("❌ I can't manage that member's roles.")],
        });
      }

      // Find all roles the target has that contain any powerful permission
      const rolesToRemove = target.roles.cache.filter((role) => {
        if (role.id === message.guild.id) return false; // skip @everyone
        if (role.managed) return false; // skip bot-managed roles
        if (role.position >= message.guild.members.me.roles.highest.position) return false; // skip roles above bot
        return POWERFUL_PERMS.some((perm) => role.permissions.has(perm));
      });

      if (rolesToRemove.size === 0) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription(`⚠️ **${target.user.tag}** has no privileged roles to remove.`)],
        });
      }

      await target.roles.remove(rolesToRemove, `Fired by ${message.author.tag}`);

      const removed = rolesToRemove.map((r) => `<@&${r.id}>`).join(', ');

      const embed = new EmbedBuilder()
        .setColor(config.errorColor)
        .setTitle('🔥 Member Fired')
        .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
        .addFields(
          { name: 'User', value: `${target.user.tag} (<@${target.user.id}>)`, inline: true },
          { name: 'Fired by', value: `${message.author.tag}`, inline: true },
          { name: `Roles Removed (${rolesToRemove.size})`, value: removed }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });

      // DM the fired user
      try {
        const dm = new EmbedBuilder()
          .setColor(config.errorColor)
          .setTitle(`🔥 You've been fired in ${message.guild.name}`)
          .setDescription('All your privileged roles have been removed by an Administrator.')
          .setTimestamp();
        await target.user.send({ embeds: [dm] });
      } catch (_) {}
    } catch (err) {
      console.error('[fire]', err);
      await message.reply({
        embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Failed to fire that member.')],
      });
    }
  },
};
