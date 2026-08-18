const COLORS = {
  1: '#4ade80', // Good
  2: '#a3e635', // Fair
  3: '#facc15', // Moderate
  4: '#fb923c', // Poor
  5: '#f87171', // Very Poor
};

export default function AQIBadge({ aqi }) {
  if (!aqi) return <span className="badge badge-muted">AQI unavailable</span>;
  const color = COLORS[aqi.value] || '#94a3b8';
  return (
    <span className="badge" style={{ borderColor: color, color }}>
      AQI {aqi.value} · {aqi.label}
    </span>
  );
}
