const { EmbedBuilder } = require('discord.js');
const UserXP = require('../../models/UserXP');
const config = require('../../config');

function xpForLevel(level) {
  return 5 * level * level + 50 * level + 100;
}

module.exports = {
  name: 'rank',
  description: 'View your XP rank',
  usage: '!rank [@user]',
  category: 'Levels',
  async execute(message, args, client) {
    try {
      const target = message.mentions.users.first() || message.author;
      let userData = await UserXP.findOne({ guildId: message.guild.id, userId: target.id });
      if (!userData) userData = { xp: 0, level: 0 };

      const needed = xpForLevel(userData.level);
      const bar = Math.min(20, Math.floor((userData.xp / needed) * 20));
      const progressBar = '█'.repeat(bar) + '░'.repeat(20 - bar);

      const allUsers = await UserXP.find({ guildId: message.guild.id }).sort({ level: -1, xp: -1 });
      const rank = allUsers.findIndex((u) => u.userId === target.id) + 1;

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`🏆 ${target.username}'s Rank`)
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .addFields(
          { name: 'Level', value: `${userData.level}`, inline: true },
          { name: 'XP', value: `${userData.xp} / ${needed}`, inline: true },
          { name: 'Server Rank', value: rank > 0 ? `#${rank}` : 'Unranked', inline: true },
          { name: 'Progress', value: `\`[${progressBar}]\` ${Math.floor((userData.xp / needed) * 100)}%` },
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[rank]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not fetch rank.')] });
    }
  },
};
