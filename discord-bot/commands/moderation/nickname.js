const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'nickname',
  description: "Change a member's nickname. Use 'reset' to clear it.",
  usage: '!nickname @user <nickname|reset>',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageNicknames)) {
        return message.reply({ embeds: [errEmbed('You need **Manage Nicknames** permission.')] });
      }
      const target = message.mentions.members.first();
      if (!target) return message.reply({ embeds: [errEmbed('Please mention a valid member.')] });
      if (!target.manageable) return message.reply({ embeds: [errEmbed('I cannot manage that member\'s nickname.')] });

      const newNick = args.slice(1).join(' ');
      if (!newNick) return message.reply({ embeds: [errEmbed('Provide a new nickname or `reset`.')] });

      const final = newNick.toLowerCase() === 'reset' ? null : newNick;
      await target.setNickname(final);

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setDescription(final ? `✅ Set **${target.user.tag}**'s nickname to **${final}**.` : `✅ Reset **${target.user.tag}**'s nickname.`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[nickname]', err);
      await message.reply({ embeds: [errEmbed('Failed to change nickname.')] });
    }
  },
};
function errEmbed(t) { return new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ ${t}`); }
