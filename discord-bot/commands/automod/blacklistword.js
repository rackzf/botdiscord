const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'blacklistword',
  description: 'Add or remove a word from the blacklist',
  usage: '!blacklistword <add|remove|list> [word]',
  category: 'AutoMod',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }
      const action = args[0]?.toLowerCase();
      const word = args[1]?.toLowerCase();

      if (!['add', 'remove', 'list'].includes(action)) {
        return message.reply({ embeds: [errEmbed('Use `add`, `remove`, or `list`.')] });
      }

      const gcfg = await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, {}, { upsert: true, new: true, setDefaultsOnInsert: true });

      if (action === 'list') {
        const list = gcfg.blacklistedWords.length ? gcfg.blacklistedWords.map((w) => `\`${w}\``).join(', ') : 'None';
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.embedColor).setTitle('🚫 Blacklisted Words').setDescription(list)] });
      }

      if (!word) return message.reply({ embeds: [errEmbed('Provide a word.')] });

      if (action === 'add') {
        if (gcfg.blacklistedWords.includes(word)) return message.reply({ embeds: [errEmbed(`\`${word}\` is already blacklisted.`)] });
        gcfg.blacklistedWords.push(word);
      } else {
        gcfg.blacklistedWords = gcfg.blacklistedWords.filter((w) => w !== word);
      }
      await gcfg.save();

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ \`${word}\` has been **${action === 'add' ? 'added to' : 'removed from'}** the blacklist.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[blacklistword]', err);
      await message.reply({ embeds: [errEmbed('Failed to update blacklist.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
