const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'userinfo',
  description: 'Display info about a user',
  usage: '!userinfo [@user]',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const target = message.mentions.members.first() || message.member;
      const user = target.user;

      const roles = target.roles.cache
        .filter((r) => r.id !== message.guild.id)
        .sort((a, b) => b.position - a.position)
        .map((r) => `<@&${r.id}>`)
        .slice(0, 10)
        .join(', ') || 'None';

      const embed = new EmbedBuilder()
        .setColor(target.displayHexColor || config.embedColor)
        .setTitle(`👤 ${user.tag}`)
        .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }))
        .addFields(
          { name: 'ID', value: user.id, inline: true },
          { name: 'Nickname', value: target.nickname || 'None', inline: true },
          { name: 'Bot', value: user.bot ? 'Yes' : 'No', inline: true },
          { name: 'Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`, inline: true },
          { name: 'Joined Server', value: `<t:${Math.floor(target.joinedTimestamp / 1000)}:F>`, inline: true },
          { name: `Roles (${target.roles.cache.size - 1})`, value: roles }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[userinfo]', err);
      await message.reply({ content: '❌ Failed to fetch user info.' });
    }
  },
};
