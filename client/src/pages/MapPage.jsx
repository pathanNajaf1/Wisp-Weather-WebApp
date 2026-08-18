import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import MapView from '../components/MapView';

export default function MapPage() {
  const { user } = useAuth();
  const units = user?.preferredUnits || 'metric';
  const [points, setPoints] = useState([]);

  useEffect(() => {
    const cities = user?.savedCities || [];
    if (!cities.length) { setPoints([]); return; }

    let cancelled = false;
    Promise.all(
      cities.map((city) =>
        api.get(`/weather/${encodeURIComponent(city)}`, { params: { units } })
          .then(({ data }) => ({ city, lat: data.coord?.lat, lon: data.coord?.lon, temp: data.temp }))
          .catch(() => null)
      )
    ).then((results) => {
      if (!cancelled) setPoints(results.filter(Boolean).filter((p) => p.lat != null));
    });

    return () => { cancelled = true; };
  }, [user?.savedCities, units]);

  return (
    <div className="map-page">
      <h1>Saved cities map</h1>
      <p className="sub">Every city you've saved, plotted with its latest reading.</p>
      <MapView points={points} tall />
    </div>
  );
}
