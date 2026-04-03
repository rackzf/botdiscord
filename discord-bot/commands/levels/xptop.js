const { EmbedBuilder } = require('discord.js');
const UserXP = require('../../models/UserXP');
const config = require('../../config');

module.exports = {
  name: 'xptop',
  description: 'View the XP leaderboard',
  usage: '!xptop',
  category: 'Levels',
  async execute(message, args, client) {
    try {
      const top = await UserXP.find({ guildId: message.guild.id }).sort({ level: -1, xp: -1 }).limit(10);

      if (!top.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('📭 No XP data yet. Start chatting!')] });
      }

      const medals = ['🥇', '🥈', '🥉'];
      const rows = await Promise.all(
        top.map(async (u, i) => {
          const member = await message.guild.members.fetch(u.userId).catch(() => null);
          const name = member?.user.username ?? `User ${u.userId}`;
          const prefix = medals[i] ?? `**${i + 1}.**`;
          return `${prefix} **${name}** — Level ${u.level} (${u.xp} XP)`;
        })
      );

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🏆 XP Leaderboard')
        .setDescription(rows.join('\n'))
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[xptop]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not fetch leaderboard.')] });
    }
  },
};
