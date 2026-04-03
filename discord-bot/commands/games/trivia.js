const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'trivia',
  description: 'Answer a random trivia question',
  usage: '!trivia',
  category: 'Games',
  async execute(message, args, client) {
    try {
      const res = await fetch('https://opentdb.com/api.php?amount=1&type=multiple');
      const data = await res.json();
      if (!data.results?.length) throw new Error('No trivia question returned');

      const q = data.results[0];
      const decode = (str) => str.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'");

      const question = decode(q.question);
      const correct = decode(q.correct_answer);
      const choices = [...q.incorrect_answers.map(decode), correct].sort(() => Math.random() - 0.5);
      const letters = ['🇦', '🇧', '🇨', '🇩'];

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🧠 Trivia Time!')
        .setDescription(`**${question}**\n\n${choices.map((c, i) => `${letters[i]} ${c}`).join('\n')}`)
        .addFields({ name: 'Category', value: decode(q.category), inline: true }, { name: 'Difficulty', value: q.difficulty, inline: true })
        .setFooter({ text: 'You have 15 seconds to answer!' });

      await message.reply({ embeds: [embed] });

      const filter = (m) => m.author.id === message.author.id;
      const collected = await message.channel.awaitMessages({ filter, max: 1, time: 15000 }).catch(() => null);

      if (!collected || collected.size === 0) {
        return message.channel.send({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`⏰ Time's up! The answer was **${correct}**.`)],
        });
      }

      const answer = collected.first().content.trim();
      const correctIdx = choices.findIndex((c) => c.toLowerCase() === correct.toLowerCase());
      const correctLetter = letters[correctIdx].replace(/[\uD83C][\uDDE6-\uDDFF]/g, (m, _, i) => String.fromCharCode(m.codePointAt(0) - 0x1F1E5));

      const isCorrect =
        answer.toLowerCase() === correct.toLowerCase() ||
        answer.toUpperCase() === 'ABCD'[correctIdx];

      if (isCorrect) {
        await message.channel.send({
          embeds: [new EmbedBuilder().setColor(config.successColor).setDescription(`✅ Correct! The answer was **${correct}**. Well done!`)],
        });
      } else {
        await message.channel.send({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ Wrong! The correct answer was **${correct}**.`)],
        });
      }
    } catch (err) {
      console.error('[trivia]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Failed to fetch a trivia question. Try again!')] });
    }
  },
};
