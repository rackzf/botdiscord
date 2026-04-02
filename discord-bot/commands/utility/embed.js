const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'embed',
  description: 'Send a custom embed. Format: !embed Title | Description | #hex-color',
  usage: '!embed <title> | <description> [| #color]',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Messages** permission.')] });
      }
      const parts = args.join(' ').split('|').map((p) => p.trim());
      if (parts.length < 2) return message.reply({ embeds: [errEmbed('Format: `!embed Title | Description | #color`')] });

      const [title, description, colorStr] = parts;
      const color = colorStr?.match(/^#[0-9A-Fa-f]{6}$/) ? colorStr : config.embedColor;

      const embed = new EmbedBuilder()
        .setColor(color)
        .setTitle(title.slice(0, 256))
        .setDescription(description.slice(0, 4096))
        .setTimestamp();

      await message.delete().catch(() => {});
      await message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error('[embed]', err);
      await message.channel.send({ embeds: [errEmbed('Failed to send embed.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
