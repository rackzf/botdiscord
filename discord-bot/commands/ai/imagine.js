const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { OpenAI } = require('openai');
const config = require('../../config');

module.exports = {
  name: 'imagine',
  description: 'Generate an AI image from a text prompt',
  usage: '!imagine <prompt>',
  category: 'AI',
  async execute(message, args, client) {
    try {
      if (!args.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Provide a prompt! Usage: `!imagine <prompt>`')] });
      }

      const prompt = args.join(' ');
      const thinking = await message.reply({ embeds: [new EmbedBuilder().setColor(config.embedColor).setDescription(`🎨 Generating image for: **${prompt.slice(0, 100)}**...`)] });

      const openai = new OpenAI({
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      });

      const response = await openai.images.generate({
        model: 'gpt-image-1',
        prompt,
        n: 1,
        size: '1024x1024',
      });

      const b64 = response.data[0]?.b64_json;
      if (!b64) throw new Error('No image returned');

      const buffer = Buffer.from(b64, 'base64');
      const attachment = new AttachmentBuilder(buffer, { name: 'imagine.png' });

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🎨 AI Image Generated')
        .setDescription(`**Prompt:** ${prompt.slice(0, 200)}`)
        .setImage('attachment://imagine.png')
        .setTimestamp();

      await thinking.delete().catch(() => {});
      await message.reply({ embeds: [embed], files: [attachment] });
    } catch (err) {
      console.error('[imagine]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Image generation failed. Try a different prompt.')] });
    }
  },
};
