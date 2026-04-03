const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'setverify',
  description: 'Set the role given when members verify',
  usage: '!setverify [@role | off]',
  category: 'Security',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Only **Administrators** can use this command.')] });
      }

      let gcfg = await GuildConfig.findOne({ guildId: message.guild.id });
      if (!gcfg) gcfg = new GuildConfig({ guildId: message.guild.id });

      if (args[0]?.toLowerCase() === 'off') {
        gcfg.verifyRoleId = null;
        await gcfg.save();
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription('✅ Verification system disabled.')] });
      }

      const role = message.mentions.roles.first();
      if (!role) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Mention a role or use `off`. Usage: `!setverify @role`')] });
      }

      gcfg.verifyRoleId = role.id;
      await gcfg.save();

      await message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(config.successColor)
            .setDescription(`✅ Verification role set to **${role.name}**.\nMembers can now use \`!verify\` to get the role.`),
        ],
      });
    } catch (err) {
      console.error('[setverify]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Failed to set verification role.')] });
    }
  },
};
