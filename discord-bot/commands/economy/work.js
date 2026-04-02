const { EmbedBuilder } = require('discord.js');
const Economy = require('../../models/Economy');
const config = require('../../config');

const jobs = [
  { title: 'Programmer', msg: 'You wrote clean code' },
  { title: 'Chef', msg: 'You cooked a great meal' },
  { title: 'Driver', msg: 'You drove passengers around' },
  { title: 'Artist', msg: 'You sold a painting' },
  { title: 'Teacher', msg: 'You tutored students' },
  { title: 'Streamer', msg: 'You got donations on stream' },
  { title: 'Doctor', msg: 'You treated patients' },
];

module.exports = {
  name: 'work',
  description: 'Work to earn coins (1h cooldown)',
  usage: '!work',
  category: 'Economy',
  async execute(message, args, client) {
    try {
      const data = await Economy.findOneAndUpdate(
        { guildId: message.guild.id, userId: message.author.id },
        {},
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const now = new Date();
      if (data.lastWork) {
        const diff = now - data.lastWork;
        if (diff < 3600000) {
          const rem = 3600000 - diff;
          const mins = Math.floor(rem / 60000);
          const secs = Math.floor((rem % 60000) / 1000);
          return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription(`⏰ You're tired! Come back in **${mins}m ${secs}s**.`)] });
        }
      }

      const job = jobs[Math.floor(Math.random() * jobs.length)];
      const earned = Math.floor(Math.random() * 100) + 50;
      data.balance += earned;
      data.lastWork = now;
      await data.save();

      const embed = new EmbedBuilder()
        .setColor(config.successColor)
        .setTitle(`💼 Work — ${job.title}`)
        .setDescription(`${job.msg} and earned 🪙 **+${earned}** coins!\n**New Balance:** 🪙 **${data.balance.toLocaleString()}**`)
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[work]', err);
      await message.reply({ content: '❌ Failed to process work.' });
    }
  },
};
