const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'serverstats',
  description: 'Detailed server analytics and statistics',
  usage: '!serverstats',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      await message.guild.members.fetch();
      const guild = message.guild;
      const members = guild.members.cache;
      const channels = guild.channels.cache;
      const roles = guild.roles.cache;

      const total = members.size;
      const humans = members.filter((m) => !m.user.bot).size;
      const bots = members.filter((m) => m.user.bot).size;
      const online = members.filter((m) => m.presence?.status && m.presence.status !== 'offline').size;

      const textChannels = channels.filter((c) => c.type === 0).size;
      const voiceChannels = channels.filter((c) => c.type === 2).size;
      const categories = channels.filter((c) => c.type === 4).size;

      const verificationLevels = ['None', 'Low', 'Medium', 'High', 'Highest'];
      const boostLevels = ['No Tier', 'Tier 1', 'Tier 2', 'Tier 3'];

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`📊 ${guild.name} — Server Analytics`)
        .setThumbnail(guild.iconURL({ dynamic: true }))
        .addFields(
          { name: '👥 Members', value: `Total: **${total}**\nHumans: **${humans}**\nBots: **${bots}**\nOnline: **${online}**`, inline: true },
          { name: '💬 Channels', value: `Text: **${textChannels}**\nVoice: **${voiceChannels}**\nCategories: **${categories}**`, inline: true },
          { name: '🎭 Roles', value: `**${roles.size - 1}** roles`, inline: true },
          { name: '🚀 Boost Status', value: `**${boostLevels[guild.premiumTier]}** — ${guild.premiumSubscriptionCount ?? 0} boosts`, inline: true },
          { name: '🛡️ Verification', value: verificationLevels[guild.verificationLevel] ?? 'Unknown', inline: true },
          { name: '📅 Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
          { name: '👑 Owner', value: `<@${guild.ownerId}>`, inline: true },
          { name: '🌍 Region', value: guild.preferredLocale ?? 'Unknown', inline: true },
          { name: '🆔 Server ID', value: guild.id, inline: true },
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[serverstats]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not fetch server stats.')] });
    }
  },
};
