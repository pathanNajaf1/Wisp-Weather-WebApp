const WeatherHistory = require('../models/WeatherHistory');
const { fetchFreshWeather } = require('./weatherController');
const { snapshotCity } = require('../cron/snapshotJob');

async function getHistory(req, res) {
  try {
    const city = req.params.city.trim().toLowerCase();
    const limit = Math.min(Number(req.query.limit) || 100, 500);

    const rows = await WeatherHistory.find({ city })
      .sort({ recordedAt: -1 })
      .limit(limit)
      .lean();

    res.json({ city, count: rows.length, history: rows.reverse() });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch history', error: err.message });
  }
}

// Manual trigger for testing the snapshot pipeline without waiting for the cron hour
async function snapshotNow(req, res) {
  try {
    const city = req.params.city.trim();
    const row = await snapshotCity(city);
    res.json({ message: 'Snapshot recorded', row });
  } catch (err) {
    res.status(500).json({ message: 'Snapshot failed', error: err.message });
  }
}

module.exports = { getHistory, snapshotNow };
