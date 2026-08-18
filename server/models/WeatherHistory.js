const mongoose = require('mongoose');

const weatherHistorySchema = new mongoose.Schema({
  city: { type: String, required: true, trim: true, lowercase: true },
  temp: { type: Number, required: true },
  humidity: { type: Number },
  aqi: { type: Number },
  condition: { type: String },
  recordedAt: { type: Date, required: true, default: Date.now },
});

weatherHistorySchema.index({ city: 1, recordedAt: -1 });

module.exports = mongoose.model('WeatherHistory', weatherHistorySchema);
