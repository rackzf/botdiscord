const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const config = require('../../config');

function hexToRgb(hex) {
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return { r, g, b };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

module.exports = {
  name: 'color',
  description: 'Show info about a hex color',
  usage: '!color <#hex>',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      let hex = (args[0] ?? '').replace('#', '').toLowerCase();
      if (!/^[0-9a-f]{6}$/.test(hex)) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Provide a valid 6-digit hex color. Example: `!color #FF5733`')] });
      }

      const { r, g, b } = hexToRgb(hex);
      const { h, s, l } = rgbToHsl(r, g, b);
      const decimal = parseInt(hex, 16);

      const embed = new EmbedBuilder()
        .setColor(`#${hex}`)
        .setTitle(`🎨 Color: #${hex.toUpperCase()}`)
        .setDescription(`A preview of this color is shown on the left border.`)
        .addFields(
          { name: '🔴 HEX', value: `#${hex.toUpperCase()}`, inline: true },
          { name: '🟢 RGB', value: `rgb(${r}, ${g}, ${b})`, inline: true },
          { name: '🔵 HSL', value: `hsl(${h}, ${s}%, ${l}%)`, inline: true },
          { name: '🔢 Decimal', value: `${decimal}`, inline: true },
          { name: '🖥️ CSS', value: `\`color: #${hex.toUpperCase()};\``, inline: true },
        )
        .setThumbnail(`https://singlecolorimage.com/get/${hex}/100x100`)
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[color]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not display that color.')] });
    }
  },
};
