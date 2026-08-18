import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Default marker icons don't load correctly with bundlers unless re-pointed
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function MapView({ points, tall = false }) {
  if (!points?.length) {
    return <p className="map-empty">Save a city to see it on the map.</p>;
  }

  const center = [points[0].lat, points[0].lon];

  return (
    <MapContainer center={center} zoom={3} style={{ height: tall ? '70vh' : '360px', borderRadius: '10px' }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors &copy; CARTO'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      {points.map((p) => (
        <Marker key={p.city} position={[p.lat, p.lon]}>
          <Popup>
            <strong>{p.city}</strong>
            <br />
            {p.temp != null ? `${Math.round(p.temp)}°C` : 'No data yet'}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
