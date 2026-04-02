const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'poll',
  description: 'Create a yes/no poll',
  usage: '!poll <question>',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Messages** permission.')] });
      }
      const question = args.join(' ');
      if (!question) return message.reply({ embeds: [errEmbed('Provide a question.')] });

      await message.delete().catch(() => {});

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('📊 Poll')
        .setDescription(`**${question}**`)
        .setFooter({ text: `Poll by ${message.author.tag}` })
        .setTimestamp();

      const poll = await message.channel.send({ embeds: [embed] });
      await poll.react('✅');
      await poll.react('❌');
    } catch (err) {
      console.error('[poll]', err);
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
