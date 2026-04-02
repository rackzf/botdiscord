const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'serverinfo',
  description: 'Display information about the server',
  usage: '!serverinfo',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const guild = message.guild;
      await guild.members.fetch();

      const owner = await guild.fetchOwner().catch(() => null);
      const channels = guild.channels.cache;
      const textChannels = channels.filter((c) => c.type === 0).size;
      const voiceChannels = channels.filter((c) => c.type === 2).size;
      const bots = guild.members.cache.filter((m) => m.user.bot).size;

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`🏠 ${guild.name}`)
        .setThumbnail(guild.iconURL({ dynamic: true, size: 256 }) || null)
        .addFields(
          { name: 'ID', value: guild.id, inline: true },
          { name: 'Owner', value: owner ? `${owner.user.tag}` : 'Unknown', inline: true },
          { name: 'Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: true },
          { name: 'Members', value: `${guild.memberCount} (${bots} bots)`, inline: true },
          { name: 'Channels', value: `${textChannels} text / ${voiceChannels} voice`, inline: true },
          { name: 'Roles', value: `${guild.roles.cache.size}`, inline: true },
          { name: 'Boosts', value: `${guild.premiumSubscriptionCount || 0} (Tier ${guild.premiumTier})`, inline: true },
          { name: 'Verification', value: guild.verificationLevel.toString(), inline: true }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[serverinfo]', err);
      await message.reply({ content: '❌ Failed to fetch server info.' });
    }
  },
};
