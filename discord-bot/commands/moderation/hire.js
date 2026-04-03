const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../../config');

const STAFF_ROLE_IDS = ['1488613665098694697', '1489138203054313522'];

module.exports = {
  name: 'hire',
  description: 'Give a member the staff roles (opposite of fire)',
  usage: '!hire @user',
  category: 'Moderation',
  async execute(message, args, client) {
    try {
      if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Only **Administrators** can use this command.')],
        });
      }

      const target = message.mentions.members.first();
      if (!target) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Please mention a valid member.')],
        });
      }

      if (target.id === message.author.id) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription("❌ You can't hire yourself.")],
        });
      }

      const rolesToAdd = STAFF_ROLE_IDS.filter((id) => {
        const role = message.guild.roles.cache.get(id);
        return role && role.position < message.guild.members.me.roles.highest.position;
      });

      if (rolesToAdd.length === 0) {
        return message.reply({
          embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Staff roles not found or are above my highest role.')],
        });
      }

      await target.roles.add(rolesToAdd, `Hired by ${message.author.tag}`);
      const added = rolesToAdd.map((id) => `<@&${id}>`).join(', ');

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle('🎉 Member Hired!')
        .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
        .addFields(
          { name: 'User', value: `${target.user.tag} (<@${target.user.id}>)`, inline: true },
          { name: 'Hired by', value: message.author.tag, inline: true },
          { name: `Roles Given (${rolesToAdd.length})`, value: added },
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });

      try {
        const dm = new EmbedBuilder()
          .setColor(config.successColor)
          .setTitle(`🎉 You've been hired in ${message.guild.name}!`)
          .setDescription('An Administrator has given you staff roles. Welcome to the team!')
          .setTimestamp();
        await target.user.send({ embeds: [dm] });
      } catch (_) {}
    } catch (err) {
      console.error('[hire]', err);
      await message.reply({
        embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Failed to hire that member.')],
      });
    }
  },
};
