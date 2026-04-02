const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'avatar',
  description: "Get a user's avatar",
  usage: '!avatar [@user]',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const target = message.mentions.users.first() || message.author;
      const member = message.guild.members.cache.get(target.id);

      const globalAvatar = target.displayAvatarURL({ dynamic: true, size: 1024 });
      const serverAvatar = member?.displayAvatarURL({ dynamic: true, size: 1024 });

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`🖼️ ${target.tag}'s Avatar`)
        .setImage(serverAvatar || globalAvatar)
        .setTimestamp();

      if (serverAvatar && serverAvatar !== globalAvatar) {
        embed.setDescription(`[Global Avatar](${globalAvatar}) | [Server Avatar](${serverAvatar})`);
      } else {
        embed.setDescription(`[Download Avatar](${globalAvatar})`);
      }

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[avatar]', err);
      await message.reply({ content: '❌ Failed to fetch avatar.' });
    }
  },
};
