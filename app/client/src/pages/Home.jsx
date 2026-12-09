import { Link } from 'react-router';
import { useAuth } from '../auth.jsx';
import { nav, userTypeLabel } from '../components/Layout.jsx';

const intro = {
  buyer: 'Browse local brands, place orders and track deliveries.',
  business_owner: 'Manage your brands, rent machines and fulfil orders.',
  workshop_owner: 'List your machines, publish availability and handle bookings.',
  admin: 'Manage users, complaints, listings and platform reports.',
};

export default function Home() {
  const { user } = useAuth();
  return (
    <section>
      <div className="hero">
        <h1>Welcome back, {user.fname}</h1>
        <p>{userTypeLabel[user.user_type]} · {intro[user.user_type]}</p>
      </div>
      <div className="grid">
        {nav[user.user_type].map(([to, label, text]) => (
          <Link key={to} to={to} className="card action">
            <strong>{label}</strong>
            <span className="muted">{text}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
