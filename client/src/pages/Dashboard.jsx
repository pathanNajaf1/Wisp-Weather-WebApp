import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SearchBar from '../components/SearchBar';
import SavedCities from '../components/SavedCities';
import StationModel from '../components/StationModel';
import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Dashboard() {
  const { user, removeCity } = useAuth();
  const navigate = useNavigate();
  const units = user?.preferredUnits || 'metric';
  const [overview, setOverview] = useState({});

  useEffect(() => {
    const cities = user?.savedCities || [];
    cities.forEach((city) => {
      api.get(`/weather/${encodeURIComponent(city)}`, { params: { units } })
        .then(({ data }) => setOverview((prev) => ({ ...prev, [city]: data })))
        .catch(() => {});
    });
  }, [user?.savedCities, units]);

  function goToCity(city) {
    navigate(`/city/${encodeURIComponent(city)}`);
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p className="sub">Search any city for a full station report, or jump back into one you've saved.</p>

      <SearchBar onSearch={goToCity} />

      {user?.savedCities?.length > 0 && (
        <>
          <h2 className="section-title">Saved cities</h2>
          <SavedCities cities={user.savedCities} onSelect={goToCity} onRemove={removeCity} />

          <div className="overview-grid">
            {user.savedCities.map((city) => {
              const data = overview[city];
              return (
                <button className="overview-card" key={city} onClick={() => goToCity(city)}>
                  <span className="overview-city">{city}</span>
                  {data ? (
                    <StationModel
                      temp={data.temp}
                      pressure={data.pressure}
                      humidity={data.humidity}
                      windSpeed={data.windSpeed}
                      windDeg={data.windDeg}
                      clouds={data.clouds}
                      units={units}
                      size={92}
                    />
                  ) : (
                    <span className="sub">Loading…</span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
