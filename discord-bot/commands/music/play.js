const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

module.exports = {
  name: 'play',
  description: 'Play a song in your voice channel',
  usage: '!play <song name or URL>',
  category: 'Music',
  async execute(message, args, client) {
    try {
      if (!args.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Provide a song name or URL! Usage: `!play <song>`')] });
      }

      const voiceChannel = message.member?.voice?.channel;
      if (!voiceChannel) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ You must be in a voice channel!')] });
      }

      const botVoice = message.guild.members.me?.voice?.channel;
      if (botVoice && botVoice.id !== voiceChannel.id) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ I\'m already playing in another voice channel!')] });
      }

      const query = args.join(' ');
      await client.distube.play(voiceChannel, query, {
        member: message.member,
        textChannel: message.channel,
      });
    } catch (err) {
      console.error('[play]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ Could not play that song: ${err.message}`)] });
    }
  },
};
