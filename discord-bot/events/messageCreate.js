const Guild = require('../models/Guild');
const config = require('../config');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    try {
      if (message.author.bot || !message.guild) return;

      // Fetch guild prefix from DB or use default
      let prefix = config.defaultPrefix;
      try {
        const guildData = await Guild.findOne({ guildId: message.guild.id });
        if (guildData?.prefix) prefix = guildData.prefix;
      } catch (_) {}

      if (!message.content.startsWith(prefix)) return;

      const args = message.content.slice(prefix.length).trim().split(/\s+/);
      const commandName = args.shift().toLowerCase();

      const command = client.commands.get(commandName);
      if (!command) return;

      await command.execute(message, args, client);
    } catch (err) {
      console.error('[messageCreate]', err);
      try {
        await message.reply({ content: '❌ An error occurred while running that command.' });
      } catch (_) {}
    }
  },
};
