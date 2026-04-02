const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GuildConfig = require('../../models/GuildConfig');
const config = require('../../config');

module.exports = {
  name: 'whitelist',
  description: 'Add or remove a user from the automod whitelist',
  usage: '!whitelist <add|remove|list> [@user]',
  category: 'AutoMod',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Server** permission.')] });
      }
      const action = args[0]?.toLowerCase();
      if (!['add', 'remove', 'list'].includes(action)) {
        return message.reply({ embeds: [errEmbed('Use `add`, `remove`, or `list`.')] });
      }

      const gcfg = await GuildConfig.findOneAndUpdate({ guildId: message.guild.id }, {}, { upsert: true, new: true, setDefaultsOnInsert: true });

      if (action === 'list') {
        const list = gcfg.whitelistedUsers.length ? gcfg.whitelistedUsers.map((id) => `<@${id}>`).join(', ') : 'None';
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.embedColor).setTitle('✅ Whitelisted Users').setDescription(list)] });
      }

      const target = message.mentions.users.first();
      if (!target) return message.reply({ embeds: [errEmbed('Please mention a user.')] });

      if (action === 'add') {
        if (gcfg.whitelistedUsers.includes(target.id)) return message.reply({ embeds: [errEmbed(`${target.tag} is already whitelisted.`)] });
        gcfg.whitelistedUsers.push(target.id);
      } else {
        gcfg.whitelistedUsers = gcfg.whitelistedUsers.filter((id) => id !== target.id);
      }
      await gcfg.save();

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(`✅ **${target.tag}** has been **${action === 'add' ? 'added to' : 'removed from'}** the whitelist.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[whitelist]', err);
      await message.reply({ embeds: [errEmbed('Failed to update whitelist.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
