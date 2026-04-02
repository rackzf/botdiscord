const { EmbedBuilder } = require('discord.js');
const Reminder = require('../../models/Reminder');
const config = require('../../config');

module.exports = {
  name: 'reminder',
  description: 'Set a reminder. Duration: 10m, 2h, 1d (max 7d)',
  usage: '!reminder <duration> <message>',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const durationStr = args[0];
      const msg = args.slice(1).join(' ');
      if (!durationStr || !msg) return message.reply({ embeds: [errEmbed('Format: `!reminder 30m Check the oven`')] });

      const ms = parseDuration(durationStr);
      if (!ms) return message.reply({ embeds: [errEmbed('Invalid duration. Examples: `10m`, `2h`, `1d`')] });
      if (ms > 7 * 24 * 60 * 60 * 1000) return message.reply({ embeds: [errEmbed('Max reminder duration is 7 days.')] });

      const remindAt = new Date(Date.now() + ms);
      const reminder = await Reminder.create({ userId: message.author.id, channelId: message.channel.id, message: msg, remindAt });

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`⏰ Reminder set! I'll remind you in **${durationStr}**.\n**Message:** ${msg}`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });

      // Schedule the reminder in-process
      setTimeout(async () => {
        try {
          const channel = await client.channels.fetch(reminder.channelId).catch(() => null);
          if (channel) {
            const remEmbed = new EmbedBuilder()
              .setColor(config.embedColor)
              .setTitle('⏰ Reminder!')
              .setDescription(`<@${reminder.userId}>, you asked me to remind you:\n**${reminder.message}**`)
              .setTimestamp();
            await channel.send({ embeds: [remEmbed] });
          }
          await Reminder.findByIdAndDelete(reminder._id);
        } catch (_) {}
      }, ms);
    } catch (err) {
      console.error('[reminder]', err);
      await message.reply({ embeds: [errEmbed('Failed to set reminder.')] });
    }
  },
};

function parseDuration(str) {
  const match = str.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const units = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return parseInt(match[1]) * units[match[2].toLowerCase()];
}
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
