const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

const roasts = [
  'I would roast you, but my mom said I\'m not allowed to burn trash.',
  'You\'re the reason the gene pool needs a lifeguard.',
  'I\'d agree with you, but then we\'d both be wrong.',
  'You have miles and miles of running — but you\'re still not going anywhere.',
  'You\'re like a cloud. When you disappear, it\'s a beautiful day.',
  'You\'re proof that even evolution makes mistakes.',
  'I\'d call you a tool, but that would imply you\'re at least useful.',
  'Talking to you is like reading the terms and conditions — nobody wants to.',
  'You\'re not the dumbest person in the world, but you better hope they don\'t die.',
  'If brains were gasoline, you wouldn\'t have enough to power a go-kart around a grape.',
];

module.exports = {
  name: 'roast',
  description: 'Roast a user (all in good fun!)',
  usage: '!roast [@user]',
  category: 'Fun',
  async execute(message, args, client) {
    try {
      const target = message.mentions.users.first() || message.author;
      const roast = roasts[Math.floor(Math.random() * roasts.length)];

      const embed = new EmbedBuilder()
        .setColor(config.errorColor)
        .setTitle(`🔥 Roast — ${target.username}`)
        .setDescription(roast)
        .setFooter({ text: 'All in good fun!' })
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[roast]', err);
    }
  },
};
