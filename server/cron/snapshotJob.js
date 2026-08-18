const cron = require('node-cron');
const User = require('../models/User');
const WeatherHistory = require('../models/WeatherHistory');
const { fetchFreshWeather } = require('../controllers/weatherController');

async function snapshotCity(city) {
  const weather = await fetchFreshWeather(city);
  const row = await WeatherHistory.create({
    city: city.toLowerCase(),
    temp: weather.temp,
    humidity: weather.humidity,
    aqi: weather.aqi?.value,
    condition: weather.condition,
    recordedAt: new Date(),
  });
  return row;
}

async function snapshotAllSavedCities() {
  const users = await User.find({ savedCities: { $exists: true, $ne: [] } }).lean();
  const cities = new Set();
  users.forEach((u) => u.savedCities.forEach((c) => cities.add(c)));

  console.log(`⏱️  Snapshot job: capturing ${cities.size} distinct saved cities`);

  for (const city of cities) {
    try {
      await snapshotCity(city);
    } catch (err) {
      console.warn(`Snapshot failed for "${city}":`, err.message);
    }
  }
}

function startSnapshotJob() {
  // Runs at the top of every hour
  cron.schedule('0 * * * *', () => {
    snapshotAllSavedCities().catch((err) =>
      console.error('Snapshot job crashed:', err.message)
    );
  });
  console.log('🕒 Hourly weather-history snapshot job scheduled');
}

module.exports = { startSnapshotJob, snapshotCity, snapshotAllSavedCities };
