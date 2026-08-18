export default function SavedCities({ cities, onSelect, onRemove }) {
  if (!cities?.length) return null;

  return (
    <div className="saved-cities">
      {cities.map((city) => (
        <span key={city} className="city-chip">
          <button type="button" className="chip-label" onClick={() => onSelect(city)}>
            {city}
          </button>
          <button
            type="button"
            className="chip-remove"
            aria-label={`Remove ${city}`}
            onClick={() => onRemove(city)}
          >
            ×
          </button>
        </span>
      ))}
    </div>
  );
}
