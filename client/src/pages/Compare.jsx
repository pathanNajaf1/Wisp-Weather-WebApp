import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StationModel from '../components/StationModel';

export default function Compare() {
  const { user } = useAuth();
  const units = user?.preferredUnits || 'metric';
  const [searchParams, setSearchParams] = useSearchParams();

  const cities = user?.savedCities || [];
  const [cityA, setCityA] = useState(searchParams.get('a') || cities[0] || '');
  const [cityB, setCityB] = useState(searchParams.get('b') || cities[1] || '');
  const [dataA, setDataA] = useState(null);
  const [dataB, setDataB] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = {};
    if (cityA) params.a = cityA;
    if (cityB) params.b = cityB;
    setSearchParams(params, { replace: true });
  }, [cityA, cityB, setSearchParams]);

  useEffect(() => {
    if (!cityA) { setDataA(null); return; }
    api.get(`/weather/${encodeURIComponent(cityA)}`, { params: { units } })
      .then(({ data }) => setDataA(data))
      .catch(() => setError(`Could not load ${cityA}`));
  }, [cityA, units]);

  useEffect(() => {
    if (!cityB) { setDataB(null); return; }
    api.get(`/weather/${encodeURIComponent(cityB)}`, { params: { units } })
      .then(({ data }) => setDataB(data))
      .catch(() => setError(`Could not load ${cityB}`));
  }, [cityB, units]);

  if (cities.length < 2) {
    return (
      <div className="compare-page">
        <h1>Compare</h1>
        <p className="sub">Save at least two cities from the dashboard to compare them here.</p>
      </div>
    );
  }

  return (
    <div className="compare-page">
      <h1>Compare</h1>
      {error && <p className="form-error">{error}</p>}

      <div className="compare-pickers">
        <select value={cityA} onChange={(e) => setCityA(e.target.value)}>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <span className="compare-vs">vs</span>
        <select value={cityB} onChange={(e) => setCityB(e.target.value)}>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="compare-grid">
        {[{ city: cityA, data: dataA }, { city: cityB, data: dataB }].map(({ city, data }, i) => (
          <div className="compare-col" key={i}>
            <h2>{city || '—'}</h2>
            {data ? (
              <>
                <StationModel
                  temp={data.temp}
                  pressure={data.pressure}
                  humidity={data.humidity}
                  windSpeed={data.windSpeed}
                  windDeg={data.windDeg}
                  clouds={data.clouds}
                  units={units}
                  size={150}
                />
                <ul className="compare-stats">
                  <li><span>Condition</span><strong>{data.description}</strong></li>
                  <li><span>Feels like</span><strong>{Math.round(data.feelsLike)}°</strong></li>
                  <li><span>Humidity</span><strong>{data.humidity}%</strong></li>
                  <li><span>Wind</span><strong>{Math.round(data.windSpeed)} {units === 'imperial' ? 'mph' : 'm/s'}</strong></li>
                  <li><span>AQI</span><strong>{data.aqi ? `${data.aqi.value} · ${data.aqi.label}` : '—'}</strong></li>
                </ul>
              </>
            ) : (
              <p className="sub">Loading…</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
