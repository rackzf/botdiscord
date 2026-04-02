const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'timer',
  description: 'Start a countdown timer (max 10 minutes)',
  usage: '!timer <duration> (e.g. 5m, 30s)',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      const durationStr = args[0];
      if (!durationStr) return message.reply({ embeds: [errEmbed('Provide a duration, e.g. `5m` or `30s`.')] });

      const match = durationStr.match(/^(\d+)(s|m)$/i);
      if (!match) return message.reply({ embeds: [errEmbed('Format: `!timer 5m` or `!timer 30s`')] });

      const ms = parseInt(match[1]) * (match[2].toLowerCase() === 'm' ? 60000 : 1000);
      if (ms > 10 * 60 * 1000) return message.reply({ embeds: [errEmbed('Max timer duration is 10 minutes.')] });
      if (ms < 1000) return message.reply({ embeds: [errEmbed('Min timer duration is 1 second.')] });

      const embed = new EmbedBuilder()
        .setColor(config.warnColor)
        .setDescription(`⏱️ Timer started for **${durationStr}** by <@${message.author.id}>.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });

      setTimeout(async () => {
        try {
          const doneEmbed = new EmbedBuilder()
            .setColor(config.successColor)
            .setTitle('⏱️ Timer Done!')
            .setDescription(`<@${message.author.id}>, your **${durationStr}** timer has ended!`)
            .setTimestamp();
          await message.channel.send({ embeds: [doneEmbed] });
        } catch (_) {}
      }, ms);
    } catch (err) {
      console.error('[timer]', err);
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
