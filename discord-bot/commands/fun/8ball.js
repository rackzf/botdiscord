const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

const responses = [
  '✅ It is certain.', '✅ It is decidedly so.', '✅ Without a doubt.', '✅ Yes, definitely.',
  '✅ You may rely on it.', '✅ As I see it, yes.', '✅ Most likely.', '✅ Outlook good.',
  '✅ Yes.', '✅ Signs point to yes.', '⚠️ Reply hazy, try again.', '⚠️ Ask again later.',
  '⚠️ Better not tell you now.', '⚠️ Cannot predict now.', '⚠️ Concentrate and ask again.',
  "❌ Don't count on it.", '❌ My reply is no.', '❌ My sources say no.', '❌ Outlook not so good.', '❌ Very doubtful.',
];

module.exports = {
  name: '8ball',
  description: 'Ask the magic 8-ball a question',
  usage: '!8ball <question>',
  category: 'Fun',
  async execute(message, args, client) {
    try {
      const question = args.join(' ');
      if (!question) return message.reply({ embeds: [errEmbed('Ask a question!')] });

      const answer = responses[Math.floor(Math.random() * responses.length)];
      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🎱 Magic 8-Ball')
        .addFields(
          { name: 'Question', value: question },
          { name: 'Answer', value: answer }
        )
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[8ball]', err);
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
