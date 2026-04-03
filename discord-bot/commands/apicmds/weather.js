const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

const WMO_CODES = {
  0: '☀️ Clear sky', 1: '🌤️ Mainly clear', 2: '⛅ Partly cloudy', 3: '☁️ Overcast',
  45: '🌫️ Foggy', 48: '🌫️ Icy fog', 51: '🌦️ Light drizzle', 53: '🌦️ Drizzle',
  61: '🌧️ Light rain', 63: '🌧️ Rain', 65: '🌧️ Heavy rain', 71: '🌨️ Light snow',
  73: '🌨️ Snow', 75: '❄️ Heavy snow', 80: '🌦️ Rain showers', 95: '⛈️ Thunderstorm',
};

module.exports = {
  name: 'weather',
  description: 'Get current weather for a city',
  usage: '!weather <city>',
  category: 'API',
  async execute(message, args, client) {
    try {
      if (!args.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Provide a city! Usage: `!weather <city>`')] });
      }

      const city = args.join(' ');

      // Geocode the city
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
      const geoData = await geoRes.json();
      if (!geoData.results?.length) {
        return message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription(`❌ Could not find city: **${city}**`)] });
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weathercode&temperature_unit=celsius`
      );
      const weatherData = await weatherRes.json();
      const cur = weatherData.current;

      const condition = WMO_CODES[cur.weathercode] ?? '🌡️ Unknown';
      const tempF = ((cur.temperature_2m * 9) / 5 + 32).toFixed(1);

      const embed = new EmbedBuilder()
        .setColor(config.embedColor)
        .setTitle(`🌍 Weather in ${name}, ${country}`)
        .setDescription(`**${condition}**`)
        .addFields(
          { name: '🌡️ Temperature', value: `${cur.temperature_2m}°C / ${tempF}°F`, inline: true },
          { name: '💧 Humidity', value: `${cur.relative_humidity_2m}%`, inline: true },
          { name: '💨 Wind Speed', value: `${cur.wind_speed_10m} km/h`, inline: true },
        )
        .setFooter({ text: 'Data from Open-Meteo (open-meteo.com)' })
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err) {
      console.error('[weather]', err);
      await message.reply({ embeds: [new EmbedBuilder().setColor(config.errorColor).setDescription('❌ Could not fetch weather data.')] });
    }
  },
};
