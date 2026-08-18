import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StationModel from '../components/StationModel';
import AQIBreakdown from '../components/AQIBreakdown';
import ForecastTimeline from '../components/ForecastTimeline';
import HistoryChart from '../components/HistoryChart';

function formatTime(unixSeconds, tzOffsetSeconds) {
  if (!unixSeconds) return '—';
  const d = new Date((unixSeconds + (tzOffsetSeconds || 0)) * 1000);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
}

export default function CityDetail() {
  const { cityName } = useParams();
  const { user, saveCity } = useAuth();
  const units = user?.preferredUnits || 'metric';

  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        api.get(`/weather/${encodeURIComponent(cityName)}`, { params: { units } }),
        api.get(`/weather/${encodeURIComponent(cityName)}/forecast`, { params: { units } }),
      ]);
      setWeather(weatherRes.data);
      setForecast(forecastRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load this city');
    } finally {
      setLoading(false);
    }
  }, [cityName, units]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    api.get(`/history/${encodeURIComponent(cityName)}`)
      .then(({ data }) => setHistory(data.history))
      .catch(() => setHistory([]));
  }, [cityName]);

  const isSaved = weather && user?.savedCities?.some(
    (c) => c.toLowerCase() === weather.city.toLowerCase()
  );

  if (loading) return <div className="page-loading">Reading station report…</div>;
  if (error) return (
    <div className="page-error">
      <p>{error}</p>
      <Link to="/dashboard" className="btn-ghost">Back to dashboard</Link>
    </div>
  );
  if (!weather) return null;

  return (
    <div className="city-detail">
      <Link to="/dashboard" className="back-link">← Dashboard</Link>

      <header className="city-detail-header">
        <div>
          <h1>{weather.city}{weather.country ? `, ${weather.country}` : ''}</h1>
          <p className="condition">{weather.description}</p>
        </div>
        <StationModel
          temp={weather.temp}
          pressure={weather.pressure}
          humidity={weather.humidity}
          windSpeed={weather.windSpeed}
          windDeg={weather.windDeg}
          clouds={weather.clouds}
          units={units}
          size={140}
        />
      </header>

      {!isSaved && (
        <button className="btn-primary" onClick={() => saveCity(weather.city)}>
          Save this city
        </button>
      )}

      <section className="detail-grid">
        <div className="detail-stat"><span>Feels like</span><strong>{Math.round(weather.feelsLike)}°</strong></div>
        <div className="detail-stat"><span>Min / Max</span><strong>{Math.round(weather.tempMin)}° / {Math.round(weather.tempMax)}°</strong></div>
        <div className="detail-stat"><span>Sunrise</span><strong>{formatTime(weather.sunrise, weather.timezone)}</strong></div>
        <div className="detail-stat"><span>Sunset</span><strong>{formatTime(weather.sunset, weather.timezone)}</strong></div>
        <div className="detail-stat"><span>Visibility</span><strong>{weather.visibility != null ? `${(weather.visibility / 1000).toFixed(1)} km` : '—'}</strong></div>
        <div className="detail-stat"><span>Cloud cover</span><strong>{weather.clouds}%</strong></div>
      </section>

      {forecast?.days?.length > 0 && (
        <section>
          <h2 className="section-title">5-day outlook</h2>
          <ForecastTimeline days={forecast.days} units={units} />
        </section>
      )}

      <section>
        <h2 className="section-title">Air quality breakdown</h2>
        {weather.aqi ? (
          <>
            <p className="aqi-summary">AQI {weather.aqi.value} · {weather.aqi.label}</p>
            <AQIBreakdown components={weather.aqi.components} />
          </>
        ) : (
          <p className="aqi-empty">Air quality data unavailable right now.</p>
        )}
      </section>

      <section>
        <h2 className="section-title">Temperature trend</h2>
        <HistoryChart history={history} />
      </section>
    </div>
  );
}
