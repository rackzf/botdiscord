const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const Guild = require('../../models/Guild');
const config = require('../../config');

module.exports = {
  name: 'config',
  description: 'View the current server configuration',
  usage: '!config',
  category: 'Config',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }

      const [guildData, gcfg] = await Promise.all([
        Guild.findOne({ guildId: message.guild.id }),
        GuildConfig.findOne({ guildId: message.guild.id }),
      ]);

      const ch = (id) => (id ? `<#${id}>` : '`Not set`');
      const ro = (id) => (id ? `<@&${id}>` : '`Not set`');
      const bool = (v) => (v ? '✅ Enabled' : '❌ Disabled');

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`⚙️ Server Config — ${message.guild.name}`)
        .addFields(
          { name: '🔧 General', value: `**Prefix:** \`${guildData?.prefix || '!'}\`\n**Log Channel:** ${ch(guildData?.logChannelId)}\n**Mod Log:** ${ch(gcfg?.modLogChannelId)}` },
          { name: '👋 Welcome / Goodbye', value: `**Welcome:** ${ch(gcfg?.welcomeChannelId)}\n**Goodbye:** ${ch(gcfg?.goodbyeChannelId)}\n**Auto Role:** ${ro(gcfg?.autoRoleId)}` },
          { name: '🤖 Auto Mod', value: `**Anti-Link:** ${bool(gcfg?.antilink)}\n**Anti-Spam:** ${bool(gcfg?.antispam)}\n**Anti-Invite:** ${bool(gcfg?.antiinvite)}\n**Caps Filter:** ${bool(gcfg?.capsFilter)}\n**Blacklisted Words:** ${gcfg?.blacklistedWords?.length || 0}` },
          { name: '🎟️ Tickets', value: `**Category:** ${ch(gcfg?.ticketCategoryId)}\n**Total Created:** ${gcfg?.ticketCount || 0}` }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[config]', err);
      await message.reply({ embeds: [errEmbed('Failed to fetch config.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
