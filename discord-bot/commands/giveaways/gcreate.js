const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Giveaway = require('../../models/Giveaway');
const endGiveaway = require('../../utils/endGiveaway');
const config = require('../../config');

function parseDuration(str) {
  const match = str.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const num = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return num * multipliers[unit];
}

module.exports = {
  name: 'gcreate',
  description: 'Create a giveaway',
  usage: '!gcreate <duration> <winners> <prize>',
  category: 'Giveaways',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ You need **Manage Server** permission.')] });
      }

      if (args.length < 3) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Usage: `!gcreate <duration> <winners> <prize>`\nExample: `!gcreate 1h 1 Nitro`')] });
      }

      const duration = parseDuration(args[0]);
      if (!duration) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Invalid duration. Use `10s`, `5m`, `2h`, `1d`.')] });
      }

      const winnerCount = parseInt(args[1]);
      if (!winnerCount || winnerCount < 1 || winnerCount > 20) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Winner count must be between 1 and 20.')] });
      }

      const prize = args.slice(2).join(' ');
      const endTime = new Date(Date.now() + duration);

      const giveaway = new Giveaway({
        guildId: message.guild.id,
        channelId: message.channel.id,
        prize,
        winnerCount,
        endTime,
        hostedBy: message.author.id,
      });

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🎉 GIVEAWAY!')
        .setDescription(`React with 🎉 to enter!\n\n**Prize:** ${prize}`)
        .addFields(
          { name: 'Winner(s)', value: `${winnerCount}`, inline: true },
          { name: 'Ends', value: `<t:${Math.floor(endTime.getTime() / 1000)}:R>`, inline: true },
          { name: 'Hosted by', value: `<@${message.author.id}>`, inline: true },
        )
        .setTimestamp(endTime);

      const giveawayMsg = await message.channel.send({ embeds: [embed] });
      await giveawayMsg.react('🎉').catch(() => {});

      giveaway.messageId = giveawayMsg.id;
      await giveaway.save();

      // Schedule end
      const timer = setTimeout(() => endGiveaway(client, giveaway._id), duration);
      client.giveawayTimers.set(giveaway._id.toString(), timer);

      // Collect reactions
      const collector = giveawayMsg.createReactionCollector({
        filter: (r, u) => r.emoji.name === '🎉' && !u.bot,
        time: duration,
      });

      collector.on('collect', async (reaction, user) => {
        try {
          await Giveaway.findByIdAndUpdate(giveaway._id, { $addToSet: { entries: user.id } });
        } catch (_) {}
      });

      collector.on('remove', async (reaction, user) => {
        try {
          await Giveaway.findByIdAndUpdate(giveaway._id, { $pull: { entries: user.id } });
        } catch (_) {}
      });

      await message.reply({ embeds: [new EmbedBuilder().setColor(config.successColor).setDescription(`✅ Giveaway started in <#${message.channel.id}>! Ends <t:${Math.floor(endTime.getTime() / 1000)}:R>.`)] });
    } catch (err) {
      console.error('[gcreate]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Failed to create giveaway.')] });
    }
  },
};
