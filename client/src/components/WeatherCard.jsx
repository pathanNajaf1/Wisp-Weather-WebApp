import AQIBadge from './AQIBadge';

export default function WeatherCard({ weather, onSave, isSaved }) {
  if (!weather) return null;

  return (
    <div className="weather-card">
      <div className="weather-card-top">
        <div>
          <h2>{weather.city}{weather.country ? `, ${weather.country}` : ''}</h2>
          <p className="condition">{weather.description}</p>
        </div>
        <div className="temp">{Math.round(weather.temp)}°C</div>
      </div>

      <div className="weather-card-meta">
        <span>Feels like {Math.round(weather.feelsLike)}°C</span>
        <span>Humidity {weather.humidity}%</span>
        <span>Wind {weather.windSpeed} m/s</span>
      </div>

      <div className="weather-card-badges">
        <AQIBadge aqi={weather.aqi} />
        {weather.cached && <span className="badge badge-muted">cached</span>}
      </div>

      {onSave && (
        <button className="btn-save" onClick={onSave} disabled={isSaved}>
          {isSaved ? 'Saved' : 'Save city'}
        </button>
      )}
    </div>
  );
}
