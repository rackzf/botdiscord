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
};
