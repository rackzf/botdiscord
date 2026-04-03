const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

const SUBREDDITS = ['memes', 'dankmemes', 'me_irl', 'AdviceAnimals', 'funny'];

module.exports = {
  name: 'meme',
  description: 'Get a random meme',
  usage: '!meme',
  category: 'API',
  async execute(message, args, client) {
    try {
      const sub = SUBREDDITS[Math.floor(Math.random() * SUBREDDITS.length)];
      const res = await fetch(`https://www.reddit.com/r/${sub}/hot.json?limit=50`, {
        headers: { 'User-Agent': 'ChillServerBot/1.0' },
      });
      const data = await res.json();

      const posts = data.data?.children?.filter(
        (p) => !p.data.is_self && !p.data.over_18 && p.data.post_hint === 'image'
      );

      if (!posts?.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.warnColor).setDescription('😅 Could not find a meme right now. Try again!')] });
      }

      const post = posts[Math.floor(Math.random() * posts.length)].data;

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(post.title.slice(0, 256))
        .setURL(`https://reddit.com${post.permalink}`)
        .setImage(post.url)
        .addFields(
          { name: '👍 Upvotes', value: `${post.ups.toLocaleString()}`, inline: true },
          { name: '💬 Comments', value: `${post.num_comments.toLocaleString()}`, inline: true },
          { name: '📌 Subreddit', value: `r/${sub}`, inline: true },
        )
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[meme]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not fetch a meme.')] });
    }
  },
};
