const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'massrole',
  description: 'Add or remove a role from all members (bots excluded)',
  usage: '!massrole <add|remove> @role',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Roles** permission.')] });
      }
      const action = args[0]?.toLowerCase();
      if (!['add', 'remove'].includes(action)) {
        return message.reply({ embeds: [errEmbed('Use `add` or `remove`.')] });
      }
      const role = message.mentions.roles.first();
      if (!role) return message.reply({ embeds: [errEmbed('Please mention a valid role.')] });
      if (role.managed) return message.reply({ embeds: [errEmbed('That role is managed by an integration.')] });
      if (role.position >= message.guild.members.me.roles.highest.position) {
        return message.reply({ embeds: [errEmbed('That role is higher than or equal to my highest role.')] });
      }

      const status = await message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription(`⏳ Processing... this may take a moment.`)] });

      await message.guild.members.fetch();
      const humans = message.guild.members.cache.filter((m) => !m.user.bot);
      let count = 0;
      for (const [, member] of humans) {
        try {
          if (action === 'add' && !member.roles.cache.has(role.id)) {
            await member.roles.add(role);
            count++;
          } else if (action === 'remove' && member.roles.cache.has(role.id)) {
            await member.roles.remove(role);
            count++;
          }
        } catch (_) {}
      }

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ ${action === 'add' ? 'Added' : 'Removed'} <@&${role.id}> ${action === 'add' ? 'to' : 'from'} **${count}** members.`)
        .setTimestamp();
      await status.edit({ embeds: [embed] });
    } catch (err) {
      console.error('[massrole]', err);
      await message.reply({ embeds: [errEmbed('Failed to execute massrole.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
