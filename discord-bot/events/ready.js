const Giveaway = require('../models/Giveaway');
const endGiveaway = require('../utils/endGiveaway');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`[Bot] Logged in as ${client.user.tag}`);
    client.user.setActivity('!help | Chill Server Bot', { type: 3 });

    // Recover active giveaways
    try {
      const active = await Giveaway.find({ ended: false });
      for (const giveaway of active) {
        const remaining = giveaway.endTime.getTime() - Date.now();
        const id = giveaway._id.toString();
        if (remaining <= 0) {
          endGiveaway(client, giveaway._id);
        } else {
          const timer = setTimeout(() => endGiveaway(client, giveaway._id), remaining);
          client.giveawayTimers.set(id, timer);
        }
      }
      if (active.length > 0) console.log(`[Giveaways] Recovered ${active.length} active giveaway(s)`);
    } catch (err) {
      console.error('[Giveaway Recovery]', err);
    }
  },
};
