export default function HistoryChart({ history }) {
  if (!history?.length) {
    return <p className="history-empty">No history yet — snapshots build up hourly.</p>;
  }

  const temps = history.map((h) => h.temp).filter((t) => t != null);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const range = max - min || 1;

  const width = 600;
  const height = 140;
  const step = width / Math.max(history.length - 1, 1);

  const points = history
    .map((h, i) => {
      const x = i * step;
      const y = height - ((h.temp - min) / range) * (height - 20) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="history-chart">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <div className="history-range">
        <span>{min.toFixed(1)}°C</span>
        <span>{max.toFixed(1)}°C</span>
      </div>
    </div>
  );
}
