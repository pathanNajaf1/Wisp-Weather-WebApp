// Rough EU-style reference ceilings used only to size the bars — not a
// medical or regulatory claim, just enough to make relative levels legible.
const SCALES = {
  pm2_5: { label: 'PM2.5', unit: 'µg/m³', max: 75 },
  pm10: { label: 'PM10', unit: 'µg/m³', max: 100 },
  o3: { label: 'Ozone (O₃)', unit: 'µg/m³', max: 180 },
  no2: { label: 'NO₂', unit: 'µg/m³', max: 200 },
  so2: { label: 'SO₂', unit: 'µg/m³', max: 350 },
  co: { label: 'CO', unit: 'µg/m³', max: 10000 },
  nh3: { label: 'NH₃', unit: 'µg/m³', max: 200 },
  no: { label: 'NO', unit: 'µg/m³', max: 100 },
};

export default function AQIBreakdown({ components }) {
  if (!components) {
    return <p className="aqi-empty">Pollutant breakdown unavailable for this reading.</p>;
  }

  const rows = Object.entries(SCALES)
    .filter(([key]) => components[key] != null)
    .map(([key, meta]) => ({ key, value: components[key], ...meta }));

  return (
    <div className="aqi-breakdown">
      {rows.map((row) => {
        const pct = Math.min(100, (row.value / row.max) * 100);
        return (
          <div className="aqi-row" key={row.key}>
            <span className="aqi-row-label">{row.label}</span>
            <div className="aqi-row-track">
              <div className="aqi-row-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="aqi-row-value">{row.value.toFixed(1)} {row.unit}</span>
          </div>
        );
      })}
    </div>
  );
}
