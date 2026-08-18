import StationModel from './StationModel';

function formatDay(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

export default function ForecastTimeline({ days, units }) {
  if (!days?.length) return null;

  return (
    <div className="forecast-timeline">
      {days.map((day) => (
        <div className="forecast-day" key={day.date}>
          <span className="forecast-day-label">{formatDay(day.date)}</span>
          <StationModel
            temp={(day.tempMin + day.tempMax) / 2}
            pressure={day.pressure}
            humidity={day.humidity}
            windSpeed={day.windSpeed}
            windDeg={day.windDeg}
            clouds={day.clouds}
            units={units}
            size={78}
          />
          <span className="forecast-day-range">
            {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°
          </span>
          <span className="forecast-day-pop">{day.pop}% rain</span>
        </div>
      ))}
    </div>
  );
}
