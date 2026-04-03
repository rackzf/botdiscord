const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

function safeEval(expr) {
  // Only allow safe math characters
  if (!/^[\d\s\+\-\*\/\.\(\)\^%]+$/.test(expr)) throw new Error('Invalid characters');
  // Replace ^ with ** for exponentiation
  const safe = expr.replace(/\^/g, '**');
  const result = Function('"use strict"; return (' + safe + ')')();
  if (!isFinite(result)) throw new Error('Result is not finite');
  return result;
}

module.exports = {
  name: 'calculate',
  description: 'Safely calculate a math expression',
  usage: '!calculate <expression>',
  aliases: ['calc', 'math'],
  category: 'Utility',
  async execute(message, args, client) {
    try {
      if (!args.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Provide an expression! Example: `!calculate 2^10 + 50 * 3`')] });
      }

      const expression = args.join(' ');
      const result = safeEval(expression);

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('🧮 Calculator')
        .addFields(
          { name: 'Expression', value: `\`${expression}\`` },
          { name: 'Result', value: `\`${result}\`` },
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ Invalid expression. Only use numbers and operators: \`+ - * / ^ %\``)] });
    }
  },
};
