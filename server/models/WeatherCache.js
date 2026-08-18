const mongoose = require('mongoose');

const weatherCacheSchema = new mongoose.Schema({
  city: { type: String, required: true, unique: true, trim: true, lowercase: true },
  data: { type: Object, required: true }, // cleaned weather + AQI payload
  fetchedAt: { type: Date, required: true, default: Date.now },
});

module.exports = mongoose.model('WeatherCache', weatherCacheSchema);
