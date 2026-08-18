import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="not-found">
      <p className="eyebrow">Off the chart</p>
      <h1>404</h1>
      <p className="sub">There's no station report for that route.</p>
      <Link to="/" className="btn-primary">Back to Wisp</Link>
    </div>
  );
}
