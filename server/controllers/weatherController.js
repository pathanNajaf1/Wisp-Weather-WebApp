const WeatherCache = require('../models/WeatherCache');

const CACHE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const OWM_BASE = 'https://api.openweathermap.org/data/2.5';

// OpenWeatherMap AQI scale: 1 Good, 2 Fair, 3 Moderate, 4 Poor, 5 Very Poor
const AQI_LABELS = { 1: 'Good', 2: 'Fair', 3: 'Moderate', 4: 'Poor', 5: 'Very Poor' };

function normalizeUnits(units) {
  return units === 'imperial' ? 'imperial' : 'metric';
}

async function fetchAQI(lat, lon) {
  try {
    const url = `${OWM_BASE}/air_pollution?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHER_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`AQI request failed: ${res.status}`);
    const json = await res.json();
    const entry = json.list?.[0];
    const value = entry?.main?.aqi;
    if (!value) return null;
    return {
      value,
      label: AQI_LABELS[value] || 'Unknown',
      // full pollutant breakdown in µg/m³ — the free tier gives us this for free
      components: entry.components || null,
    };
  } catch (err) {
    // Graceful fallback — a weather card should still render without AQI
    console.warn('AQI fetch failed, continuing without it:', err.message);
    return null;
  }
}

async function fetchFreshWeather(city, units = 'metric') {
  units = normalizeUnits(units);
  const url = `${OWM_BASE}/weather?q=${encodeURIComponent(city)}&units=${units}&appid=${process.env.OPENWEATHER_API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) {
    const err = new Error(res.status === 404 ? 'City not found' : 'Weather provider error');
    err.status = res.status === 404 ? 404 : 502;
    throw err;
  }
  const raw = await res.json();

  const aqi = await fetchAQI(raw.coord.lat, raw.coord.lon);

  return {
    city: raw.name,
    country: raw.sys?.country,
    coord: raw.coord,
    units,
    temp: raw.main?.temp,
    feelsLike: raw.main?.feels_like,
    tempMin: raw.main?.temp_min,
    tempMax: raw.main?.temp_max,
    humidity: raw.main?.humidity,
    pressure: raw.main?.pressure,
    visibility: raw.visibility, // meters
    condition: raw.weather?.[0]?.main,
    description: raw.weather?.[0]?.description,
    icon: raw.weather?.[0]?.icon,
    clouds: raw.clouds?.all, // % sky cover
    windSpeed: raw.wind?.speed,
    windDeg: raw.wind?.deg,
    sunrise: raw.sys?.sunrise, // unix seconds
    sunset: raw.sys?.sunset,
    timezone: raw.timezone, // seconds offset from UTC
    aqi,
  };
}

// Aggregates OpenWeatherMap's 5-day/3-hour forecast into one summary per day —
// picks the reading closest to midday as representative, plus day min/max.
async function fetchForecast(city, units = 'metric') {
  units = normalizeUnits(units);
  const url = `${OWM_BASE}/forecast?q=${encodeURIComponent(city)}&units=${units}&appid=${process.env.OPENWEATHER_API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) {
    const err = new Error(res.status === 404 ? 'City not found' : 'Forecast provider error');
    err.status = res.status === 404 ? 404 : 502;
    throw err;
  }
  const raw = await res.json();

  const byDay = new Map();
  for (const entry of raw.list) {
    const dateKey = entry.dt_txt.slice(0, 10); // "YYYY-MM-DD"
    if (!byDay.has(dateKey)) byDay.set(dateKey, []);
    byDay.get(dateKey).push(entry);
  }

  const days = [...byDay.entries()].slice(0, 5).map(([date, entries]) => {
    const temps = entries.map((e) => e.main.temp);
    // prefer the 12:00 reading as "representative"; fall back to the middle entry
    const midday =
      entries.find((e) => e.dt_txt.endsWith('12:00:00')) ||
      entries[Math.floor(entries.length / 2)];

    return {
      date,
      tempMin: Math.min(...temps),
      tempMax: Math.max(...temps),
      condition: midday.weather?.[0]?.main,
      description: midday.weather?.[0]?.description,
      icon: midday.weather?.[0]?.icon,
      humidity: midday.main?.humidity,
      pressure: midday.main?.pressure,
      windSpeed: midday.wind?.speed,
      windDeg: midday.wind?.deg,
      clouds: midday.clouds?.all,
      pop: Math.round((midday.pop || 0) * 100), // probability of precipitation, %
    };
  });

  return { city: raw.city?.name, units, days };
}

function cacheKey(city, units) {
  return `${city.toLowerCase()}:${normalizeUnits(units)}`;
}

async function getWeather(req, res) {
  try {
    const city = req.params.city.trim();
    const units = normalizeUnits(req.query.units);
    const key = cacheKey(city, units);

    const cached = await WeatherCache.findOne({ city: key });
    const isFresh = cached && Date.now() - cached.fetchedAt.getTime() < CACHE_WINDOW_MS;

    if (isFresh) {
      return res.json({ ...cached.data, cached: true });
    }

    const fresh = await fetchFreshWeather(city, units);

    await WeatherCache.findOneAndUpdate(
      { city: key },
      { city: key, data: fresh, fetchedAt: new Date() },
      { upsert: true }
    );

    res.json({ ...fresh, cached: false });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message || 'Failed to fetch weather' });
  }
}

async function getForecast(req, res) {
  try {
    const city = req.params.city.trim();
    const units = normalizeUnits(req.query.units);
    const forecast = await fetchForecast(city, units);
    res.json(forecast);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message || 'Failed to fetch forecast' });
  }
}

module.exports = { getWeather, getForecast, fetchFreshWeather, fetchForecast };
