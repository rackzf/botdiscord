const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'help',
  description: 'Show all commands by category',
  usage: '!help [command]',
  category: 'Utility',
  async execute(message, args, client) {
    try {
      // Specific command help
      if (args[0]) {
        const cmd = client.commands.get(args[0].toLowerCase());
        if (!cmd) {
          return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ Command \`${args[0]}\` not found.`)] });
        }
        const embed = new EmbedBuilder()
          .setColor(config.embedColor)
          .setTitle(`📖 Command: ${cmd.name}`)
          .addFields(
            { name: 'Description', value: cmd.description || 'N/A' },
            { name: 'Usage', value: `\`${cmd.usage || cmd.name}\`` },
            { name: 'Category', value: cmd.category || 'Uncategorized' }
          );
        return message.reply({ embeds: [embed] });
      }

      // Group commands by category
      const categories = {};
      client.commands.forEach((cmd) => {
        const cat = cmd.category || 'Uncategorized';
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(`\`${cmd.name}\``);
      });

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle('🤖 Chill Server Bot — Commands')
        .setDescription(`Use \`!help <command>\` for details on a specific command.`)
        .setFooter({ text: `${client.commands.size} total commands` })
        .setTimestamp();

      for (const [cat, cmds] of Object.entries(categories)) {
        const icons = { Moderation: '🛡️', Utility: '🔧', Economy: '💰', System: '⚙️' };
        embed.addFields({ name: `${icons[cat] || '📌'} ${cat}`, value: cmds.join(', ') });
      }

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[help]', err);
      await message.reply({ content: '❌ Failed to display help.' });
    }
  },
};
