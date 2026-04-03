require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  mongoUri: process.env.MONGO_URI,
  defaultPrefix: '!',
  embedColor: '#5865F2',
  errorColor: '#ED4245',
  successColor: '#57F287',
  warnColor: '#FEE75C',
  economyDailyAmount: 100,
  economyStartingBalance: 0,
  shopItems: [
    { id: 'fishingrod', name: '🎣 Fishing Rod', price: 1000, description: 'Catch fish and earn coins' },
    { id: 'lootbox', name: '📦 Loot Box', price: 2500, description: 'Open for a random reward' },
    { id: 'shield', name: '🛡️ Shield', price: 3000, description: 'Protect your coins once from robbery' },
    { id: 'xpbooster', name: '⚡ XP Booster', price: 4000, description: 'Doubles XP gain for 1 hour' },
    { id: 'vip', name: '👑 VIP Badge', price: 10000, description: 'Exclusive VIP status — flex on others' },
    { id: 'bomb', name: '💣 Coin Bomb', price: 5000, description: 'Steal up to 500 coins from someone' },
  ],
};
