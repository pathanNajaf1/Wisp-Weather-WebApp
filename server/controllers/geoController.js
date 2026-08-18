const GEO_BASE = 'https://api.openweathermap.org/geo/1.0';

async function searchCities(req, res) {
  try {
    const q = (req.query.q || '').trim();
    if (q.length < 2) {
      return res.json({ results: [] });
    }

    const url = `${GEO_BASE}/direct?q=${encodeURIComponent(q)}&limit=5&appid=${process.env.OPENWEATHER_API_KEY}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Geocoding request failed: ${response.status}`);
    }
    const raw = await response.json();

    const results = raw.map((place) => ({
      name: place.name,
      state: place.state || null,
      country: place.country,
      lat: place.lat,
      lon: place.lon,
      // a display label like "Vadodara, Gujarat, IN" for a search dropdown
      label: [place.name, place.state, place.country].filter(Boolean).join(', '),
    }));

    res.json({ results });
  } catch (err) {
    res.status(502).json({ message: 'City search failed', error: err.message });
  }
}

module.exports = { searchCities };
