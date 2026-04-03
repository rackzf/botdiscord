const { EmbedBuilder } = require('discord.js');
const { OpenAI } = require('openai');
const config = require('../../config');

module.exports = {
  name: 'ask',
  description: 'Ask the AI anything',
  usage: '!ask <question>',
  category: 'AI',
  async execute(message, args, client) {
    try {
      if (!args.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Provide a question! Usage: `!ask <question>`')] });
      }

      const question = args.join(' ');
      const thinking = await message.reply({ embeds: [new EmbedBuilder().setColor(config.embedColor).setDescription('🤖 Thinking...')] });

      const openai = new OpenAI({
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      });

      const response = await openai.chat.completions.create({
        model: 'gpt-5-mini',
        messages: [
          { role: 'system', content: 'You are a helpful assistant for a Discord bot called Chill Server Bot. Keep answers concise (under 1500 characters) and friendly.' },
          { role: 'user', content: question },
        ],
        max_completion_tokens: 500,
      });

      const answer = response.choices[0]?.message?.content ?? 'No response.';
      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🤖 AI Response')
        .addFields(
          { name: 'Question', value: question.slice(0, 256) },
          { name: 'Answer', value: answer.slice(0, 1024) },
        )
        .setTimestamp();

      await thinking.edit({ embeds: [embed] });
    } catch (err) {
      console.error('[ask]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ AI failed to respond. Try again later.')] });
    }
  },
};
