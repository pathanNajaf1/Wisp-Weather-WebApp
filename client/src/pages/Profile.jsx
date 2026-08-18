import { useAuth } from '../context/AuthContext';
import SavedCities from '../components/SavedCities';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, updateUnits, removeCity } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="profile-page">
      <h1>Profile</h1>

      <section className="profile-section">
        <h2 className="section-title">Account</h2>
        <ul className="compare-stats">
          <li><span>Username</span><strong>{user?.username}</strong></li>
          <li><span>Email</span><strong>{user?.email}</strong></li>
        </ul>
      </section>

      <section className="profile-section">
        <h2 className="section-title">Units</h2>
        <div className="units-toggle">
          <button
            className={user?.preferredUnits === 'metric' ? 'active' : ''}
            onClick={() => updateUnits('metric')}
          >
            °C · metric
          </button>
          <button
            className={user?.preferredUnits === 'imperial' ? 'active' : ''}
            onClick={() => updateUnits('imperial')}
          >
            °F · imperial
          </button>
        </div>
      </section>

      <section className="profile-section">
        <h2 className="section-title">Saved cities</h2>
        {user?.savedCities?.length ? (
          <SavedCities
            cities={user.savedCities}
            onSelect={(city) => navigate(`/city/${encodeURIComponent(city)}`)}
            onRemove={removeCity}
          />
        ) : (
          <p className="sub">No cities saved yet — search one from the dashboard.</p>
        )}
      </section>
    </div>
  );
}
