import { Link } from 'react-router-dom';
import StationModel from '../components/StationModel';

export default function Landing() {
  return (
    <div className="landing">
      <nav className="topbar topbar-public">
        <span className="brand">Wisp<span className="brand-dot">·</span></span>
        <div className="topbar-user">
          <Link to="/login" className="btn-ghost">Log in</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </nav>

      <header className="landing-hero">
        <div className="landing-copy">
          <p className="eyebrow">Live weather &amp; air-quality reporting</p>
          <h1>Read the sky like a station report.</h1>
          <p className="sub">
            Wisp turns live weather and air-quality data into something closer
            to an actual synoptic chart — station models instead of stock
            icons, full pollutant breakdowns instead of a single number, and
            history that builds up the longer you use it.
          </p>
          <div className="hero-ctas">
            <Link to="/register" className="btn-primary">Create a free account</Link>
            <Link to="/login" className="btn-ghost">I already have one</Link>
          </div>
        </div>
        <div className="landing-model">
          <StationModel temp={22} pressure={1013} humidity={58} windSpeed={6} windDeg={220} clouds={40} size={190} />
          <p className="model-caption">Temp · pressure · humidity · wind — one glyph, read at a glance.</p>
        </div>
      </header>

      <section className="landing-features">
        <div className="feature">
          <h3>5-day forecast timeline</h3>
          <p>Aggregated from 3-hour intervals into a real day-by-day outlook, each day plotted as its own station model.</p>
        </div>
        <div className="feature">
          <h3>Full pollutant breakdown</h3>
          <p>Not just an AQI number — PM2.5, PM10, O₃, NO₂ and more, each shown against its own scale.</p>
        </div>
        <div className="feature">
          <h3>Compare cities side by side</h3>
          <p>Pick two saved cities and see their readings plotted next to each other.</p>
        </div>
        <div className="feature">
          <h3>Real history, not fake data</h3>
          <p>An hourly snapshot job builds up genuine trend lines for every city you save.</p>
        </div>
      </section>

      <footer className="landing-footer">Wisp — built as a full-stack MERN project.</footer>
    </div>
  );
}
