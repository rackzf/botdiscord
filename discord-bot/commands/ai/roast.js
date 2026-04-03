const { EmbedBuilder } = require('discord.js');
const { OpenAI } = require('openai');
const config = require('../../config');

module.exports = {
  name: 'roast',
  description: 'Get the AI to roast someone',
  usage: '!roast @user',
  category: 'AI',
  async execute(message, args, client) {
    try {
      const target = message.mentions.users.first() || message.author;
      const thinking = await message.reply({ embeds: [new EmbedBuilder().setColor(config.embedColor).setDescription(`🔥 Roasting **${target.username}**...`)] });

      const openai = new OpenAI({
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      });

      const response = await openai.chat.completions.create({
        model: 'gpt-5-mini',
        messages: [
          { role: 'system', content: 'You are a witty roastmaster for a Discord server. Deliver one savage but harmless, funny roast in 2-3 sentences. Do not use slurs or genuinely offensive content — keep it playful and comedic.' },
          { role: 'user', content: `Roast a Discord user named "${target.username}". Make it funny and creative.` },
        ],
        max_completion_tokens: 200,
      });

      const roast = response.choices[0]?.message?.content ?? 'No roast available.';

      const embed = new EmbedBuilder()
        .setColor('#FF6B35')
        .setTitle(`🔥 Roasting ${target.username}`)
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setDescription(roast)
        .setTimestamp();

      await thinking.edit({ embeds: [embed] });
    } catch (err) {
      console.error('[roast]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ AI roast failed. They got lucky!')] });
    }
  },
};
