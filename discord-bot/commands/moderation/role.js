const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'role',
  description: 'Add or remove a role from a member',
  usage: '!role <add|remove> @user @role',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Roles** permission.')] });
      }
      const action = args[0]?.toLowerCase();
      if (!['add', 'remove'].includes(action)) {
        return message.reply({ embeds: [errEmbed('Use `add` or `remove`. Example: `!role add @user @role`')] });
      }
      const target = message.mentions.members.first();
      const role = message.mentions.roles.first();
      if (!target || !role) return message.reply({ embeds: [errEmbed('Mention a valid member and role.')] });
      if (role.managed) return message.reply({ embeds: [errEmbed('That role is managed by an integration.')] });
      if (role.position >= message.guild.members.me.roles.highest.position) {
        return message.reply({ embeds: [errEmbed('That role is higher than or equal to my highest role.')] });
      }

      if (action === 'add') {
        await target.roles.add(role);
      } else {
        await target.roles.remove(role);
      }

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ ${action === 'add' ? 'Added' : 'Removed'} <@&${role.id}> ${action === 'add' ? 'to' : 'from'} **${target.user.tag}**.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[role]', err);
      await message.reply({ embeds: [errEmbed('Failed to modify role.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
