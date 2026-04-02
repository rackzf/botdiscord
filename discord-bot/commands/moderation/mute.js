const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'mute',
  description: 'Timeout (mute) a member. Duration: 1m, 1h, 1d (max 28d)',
  usage: '!mute @user <duration> [reason]',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
        return message.reply({ embeds: [errorEmbed('You need **Moderate Members** permission.')] });
      }

      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errorEmbed('Please mention a valid member.')] });
      if (!target.moderatable) return message.reply({ embeds: [errorEmbed('I cannot moderate that member.')] });

      const durationStr = args[1];
      if (!durationStr) return message.reply({ embeds: [errorEmbed('Please provide a duration (e.g. `10m`, `2h`, `1d`).')] });

      const ms = parseDuration(durationStr);
      if (!ms) return message.reply({ embeds: [errorEmbed('Invalid duration. Use formats like `10m`, `2h`, `1d`.')] });

      const maxMs = 28 * 24 * 60 * 60 * 1000;
      if (ms > maxMs) return message.reply({ embeds: [errorEmbed('Duration cannot exceed 28 days.')] });

      const reason = args.slice(2).join(' ') || 'No reason provided';
      await target.timeout(ms, reason);

      const embed = new EmbedBuilder()
        .setColor(config.warnColor)
        .setTitle('🔇 Member Muted (Timeout)')
        .addFields(
          { name: 'User', value: `${target.user.tag}`, inline: true },
          { name: 'Duration', value: durationStr, inline: true },
          { name: 'Moderator', value: `${message.author.tag}`, inline: true },
          { name: 'Reason', value: reason }
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[mute]', err);
      await message.reply({ embeds: [errorEmbed('Failed to mute that member.')] });
    }
  },
};

function parseDuration(str) {
  const match = str.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const num = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  const units = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return num * units[unit];
}

function errorEmbed(text) {
  return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${text}`);
}
