const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'setautorole',
  description: 'Set a role to be automatically assigned to new members. Use "none" to disable.',
  usage: '!setautorole @role|none',
  category: 'Config',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }

      let roleId = null;
      if (args[0]?.toLowerCase() !== 'none') {
        const role = message.mentions.roles.first();
        if (!role) return message.reply({ embeds: [errEmbed('Mention a role or type `none` to disable.')] });
        roleId = role.id;
      }

      await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, { autoRoleId: roleId }, { upsert: true, new: true });

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(roleId ? `✅ Auto-role set to <@&${roleId}>.` : '✅ Auto-role **disabled**.')
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[setautorole]', err);
      await message.reply({ embeds: [errEmbed('Failed to set auto-role.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
