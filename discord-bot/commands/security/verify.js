const { EmbedBuilder } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'verify',
  description: 'Verify yourself to gain access to the server',
  usage: '!verify',
  category: 'Security',
  async execute(message, args, client) {
    try {
      const gcfg = await GuildConfig.findOne({ guildId: message.guild.id });
      if (!gcfg?.verifyRoleId) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('⚠️ No verification role has been set up. Ask an admin to use `!setverify @role`.')],
        });
      }

      const role = message.guild.roles.cache.get(gcfg.verifyRoleId);
      if (!role) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Verification role not found. Please contact an admin.')] });
      }

      if (message.member.roles.cache.has(role.id)) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('✅ You are already verified!')] });
      }

      await message.member.roles.add(role, 'Member verified');

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('✅ Verified!')
        .setDescription(`Welcome, <@${message.author.id}>! You've been verified and granted the **${role.name}** role.`)
        .setTimestamp();

      await message.reply({ embeds: [embed] });

      try { await message.delete(); } catch (_) {}
    } catch (err) {
      console.error('[verify]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Verification failed.')] });
    }
  },
};
