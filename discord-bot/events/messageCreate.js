const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const Guild = require('../models/Guild');
const GuildConfig = require('../models/GuildConfig');
const AFK = require('../models/AFK');
const UserXP = require('../models/UserXP');
const config = require('../config');

const spamTracker = new Map();

function xpForLevel(level) {
  return 5 * level * level + 50 * level + 100;
}

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    try {
      if (message.author.bot || !message.guild) return;

      let prefix = config.defaultPrefix;
      try {
        const guildData = await Guild.findOne({ guildId: message.guild.id });
        if (guildData?.prefix) prefix = guildData.prefix;
      } catch (_) {}

      // ── AFK: remove AFK if the author was AFK ──
      try {
        const afkEntry = await AFK.findOne({ guildId: message.guild.id, userId: message.author.id });
        if (afkEntry) {
          await AFK.deleteOne({ guildId: message.guild.id, userId: message.author.id });
          const embed = new EmbedBuilder()
            .setColor(config.successColor)
            .setDescription(`✅ Welcome back <@${message.author.id}>! Your AFK has been removed.`);
          const msg = await message.channel.send({ embeds: [embed] });
          setTimeout(() => msg.delete().catch(() => {}), 5000);
        }
      } catch (_) {}

      // ── AFK: notify if someone mentions an AFK user ──
      try {
        if (message.mentions.users.size > 0) {
          for (const [, user] of message.mentions.users) {
            const afkEntry = await AFK.findOne({ guildId: message.guild.id, userId: user.id });
            if (afkEntry) {
              const since = Math.floor(afkEntry.since.getTime() / 1000);
              const embed = new EmbedBuilder()
                .setColor(config.warnColor)
                .setDescription(`💤 **${user.username}** is AFK: ${afkEntry.reason} — <t:${since}:R>`);
              await message.channel.send({ embeds: [embed] });
            }
          }
        }
      } catch (_) {}

      // ── Auto Moderation ──
      try {
        const gcfg = await GuildConfig.findOne({ guildId: message.guild.id });
        if (gcfg) {
          const isWhitelisted = gcfg.whitelistedUsers.includes(message.author.id);
          const isMod = message.member?.permissions.has(PermissionFlagsBits.ManageMessages);

          if (!isWhitelisted && !isMod) {
            const content = message.content;

            if (gcfg.antilink && /https?:\/\/\S+/i.test(content)) {
              await message.delete().catch(() => {});
              const em = new EmbedBuilder().setColor(config.errorColor).setDescription('🔗 Links are not allowed in this server.');
              const m = await message.channel.send({ embeds: [em] });
              setTimeout(() => m.delete().catch(() => {}), 4000);
              return;
            }

            if (gcfg.antiinvite && /(discord\.gg|discord\.com\/invite)\/\S+/i.test(content)) {
              await message.delete().catch(() => {});
              const em = new EmbedBuilder().setColor(config.errorColor).setDescription('🚫 Discord invites are not allowed here.');
              const m = await message.channel.send({ embeds: [em] });
              setTimeout(() => m.delete().catch(() => {}), 4000);
              return;
            }

            if (gcfg.antispam) {
              const key = `${message.guild.id}-${message.author.id}`;
              const now = Date.now();
              const tracker = spamTracker.get(key) || { count: 0, first: now };
              if (now - tracker.first < 5000) {
                tracker.count++;
              } else {
                tracker.count = 1;
                tracker.first = now;
              }
              spamTracker.set(key, tracker);
              if (tracker.count >= 5) {
                await message.delete().catch(() => {});
                const em = new EmbedBuilder().setColor(config.errorColor).setDescription('⚠️ Stop spamming!');
                const m = await message.channel.send({ embeds: [em] });
                setTimeout(() => m.delete().catch(() => {}), 4000);
                spamTracker.set(key, { count: 0, first: now });
                return;
              }
            }

            if (gcfg.capsFilter && content.length >= 8) {
              const upper = content.replace(/[^a-zA-Z]/g, '');
              if (upper.length > 0) {
                const pct = (upper.split('').filter((c) => c === c.toUpperCase()).length / upper.length) * 100;
                if (pct >= gcfg.capsPercent) {
                  await message.delete().catch(() => {});
                  const em = new EmbedBuilder().setColor(config.errorColor).setDescription('🔤 Please avoid excessive caps.');
                  const m = await message.channel.send({ embeds: [em] });
                  setTimeout(() => m.delete().catch(() => {}), 4000);
                  return;
                }
              }
            }

            if (gcfg.blacklistedWords.length > 0) {
              const lower = content.toLowerCase();
              const found = gcfg.blacklistedWords.find((w) => lower.includes(w.toLowerCase()));
              if (found) {
                await message.delete().catch(() => {});
                const em = new EmbedBuilder().setColor(config.errorColor).setDescription('🚫 Your message contained a blacklisted word.');
                const m = await message.channel.send({ embeds: [em] });
                setTimeout(() => m.delete().catch(() => {}), 4000);
                return;
              }
            }
          }
        }
      } catch (_) {}

      // ── XP & Level System ──
      if (!message.content.startsWith(prefix)) {
        try {
          const xpCooldown = 60 * 1000;
          const xpGain = Math.floor(Math.random() * 11) + 15;
          let userData = await UserXP.findOne({ guildId: message.guild.id, userId: message.author.id });
          if (!userData) {
            userData = new UserXP({ guildId: message.guild.id, userId: message.author.id });
          }
          const now = Date.now();
          if (!userData.lastXP || now - userData.lastXP.getTime() >= xpCooldown) {
            userData.xp += xpGain;
            userData.lastXP = new Date();
            const xpNeeded = xpForLevel(userData.level);
            if (userData.xp >= xpNeeded) {
              userData.xp -= xpNeeded;
              userData.level += 1;
              try {
                const gcfg = await GuildConfig.findOne({ guildId: message.guild.id });
                const lvlChannelId = gcfg?.levelUpChannelId;
                const lvlChannel = lvlChannelId
                  ? message.guild.channels.cache.get(lvlChannelId)
                  : message.channel;
                if (lvlChannel) {
                  const lvlEmbed = new EmbedBuilder()
                    .setColor(config.embedColor)
                    .setDescription(`🎉 <@${message.author.id}> leveled up to **Level ${userData.level}**!`);
                  lvlChannel.send({ embeds: [lvlEmbed] }).catch(() => {});
                }
              } catch (_) {}
            }
            await userData.save();
          }
        } catch (_) {}
      }

      // ── Command Handling ──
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
