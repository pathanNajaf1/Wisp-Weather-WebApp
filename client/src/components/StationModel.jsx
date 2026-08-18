// A simplified meteorological "station model": the notation used on real
// synoptic weather charts, where temperature, pressure, humidity, wind and
// sky cover are all plotted around a single circle instead of a card full
// of icons and labels.
export default function StationModel({
  temp,
  pressure,
  humidity,
  windSpeed,
  windDeg,
  clouds = 0,
  units = 'metric',
  size = 120,
}) {
  const r = size * 0.14;
  const cx = size / 2;
  const cy = size / 2;

  // Sky-cover fill: a pie slice proportional to cloud %, meteorological
  // convention (0% = empty circle, 100% = fully filled).
  const cloudFraction = Math.max(0, Math.min(100, clouds ?? 0)) / 100;
  const sweepAngle = cloudFraction * 360;
  const largeArc = sweepAngle > 180 ? 1 : 0;
  const rad = (Math.PI / 180) * (sweepAngle - 90);
  const arcX = cx + r * Math.cos(rad);
  const arcY = cy + r * Math.sin(rad);
  const cloudPath =
    cloudFraction >= 0.999
      ? `M ${cx} ${cy} m -${r},0 a ${r},${r} 0 1,0 ${r * 2},0 a ${r},${r} 0 1,0 -${r * 2},0`
      : `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${arcX} ${arcY} Z`;

  // Wind barb: a line pointing FROM the direction the wind is coming
  // (standard meteorological convention), length scaled to speed, with tick
  // marks standing in for barb feathers.
  const hasWind = windSpeed != null && windDeg != null;
  const windLen = hasWind ? Math.min(size * 0.42, size * 0.18 + windSpeed * 2) : 0;
  const angleRad = ((windDeg ?? 0) - 90) * (Math.PI / 180);
  const tailX = cx + (r + windLen) * Math.cos(angleRad);
  const tailY = cy + (r + windLen) * Math.sin(angleRad);
  const shaftStartX = cx + r * Math.cos(angleRad);
  const shaftStartY = cy + r * Math.sin(angleRad);
  const featherCount = hasWind ? Math.min(5, Math.max(1, Math.round(windSpeed / 4))) : 0;

  const tempUnit = units === 'imperial' ? '°F' : '°C';

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} className="station-model">
      {hasWind && (
        <g stroke="var(--storm)" strokeWidth="1.6" strokeLinecap="round">
          <line x1={shaftStartX} y1={shaftStartY} x2={tailX} y2={tailY} />
          {Array.from({ length: featherCount }).map((_, i) => {
            const t = 0.35 + (i / Math.max(featherCount, 1)) * 0.6;
            const fx = shaftStartX + (tailX - shaftStartX) * t;
            const fy = shaftStartY + (tailY - shaftStartY) * t;
            const perpAngle = angleRad + Math.PI / 2;
            const fx2 = fx + 7 * Math.cos(angleRad - 0.6);
            const fy2 = fy + 7 * Math.sin(angleRad - 0.6);
            return <line key={i} x1={fx} y1={fy} x2={fx2} y2={fy2} />;
          })}
        </g>
      )}

      <circle cx={cx} cy={cy} r={r} fill="var(--panel)" stroke="var(--ink)" strokeWidth="1.4" />
      {clouds != null && (
        <path d={cloudPath} fill="var(--ink)" opacity="0.82" />
      )}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--ink)" strokeWidth="1.4" />

      {temp != null && (
        <text x={cx - r - 6} y={cy - r * 0.4} textAnchor="end" className="sm-label sm-temp">
          {Math.round(temp)}{tempUnit}
        </text>
      )}
      {pressure != null && (
        <text x={cx + r + 6} y={cy - r * 0.4} textAnchor="start" className="sm-label sm-pressure">
          {String(Math.round(pressure)).slice(-3)}
        </text>
      )}
      {humidity != null && (
        <text x={cx - r - 6} y={cy + r * 0.9} textAnchor="end" className="sm-label sm-humidity">
          {humidity}%
        </text>
      )}
      {windSpeed != null && (
        <text x={cx + r + 6} y={cy + r * 0.9} textAnchor="start" className="sm-label sm-wind">
          {Math.round(windSpeed)}{units === 'imperial' ? 'mph' : 'm/s'}
        </text>
      )}
    </svg>
  );
}
