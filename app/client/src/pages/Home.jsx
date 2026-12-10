import { Link } from 'react-router';
import { useAuth } from '../auth.jsx';
import {
  ArrowRightIcon,
  CartIcon,
  ClockIcon,
  GearIcon,
  MapPinIcon,
  ShieldIcon,
  StoreIcon,
  TruckIcon,
  UserIcon,
} from '../components/Icons.jsx';
import { nav, userTypeLabel } from '../components/Layout.jsx';
import useTitle from '../useTitle.js';

const intro = {
  buyer: 'Browse local brands, place orders and track deliveries.',
  business_owner: 'Manage your brands, rent machines and fulfil orders.',
  workshop_owner: 'List your machines, publish availability and handle bookings.',
  admin: 'Manage users, complaints, listings and platform reports.',
};

const iconFor = (to) => {
  if (to.includes('cart')) return <CartIcon size={19} />;
  if (to.includes('profile')) return <MapPinIcon size={19} />;
  if (to.includes('orders')) return <TruckIcon size={19} />;
  if (to.includes('brands')) return <StoreIcon size={19} />;
  if (to.includes('equipment') || to.includes('workshops')) return <GearIcon size={19} />;
  if (to.includes('availability') || to.includes('bookings')) return <ClockIcon size={19} />;
  if (to.includes('admin')) return <ShieldIcon size={19} />;
  return <UserIcon size={19} />;
};

export default function Home() {
  useTitle('Home');
  const { user } = useAuth();

  return (
    <section>
      <div className="home-welcome">
        <div>
          <div className="home-welcome-meta">
            <span className={`role-pill ${user.user_type}`}>
              {userTypeLabel[user.user_type]}
            </span>
          </div>
          <h1 tabIndex={-1}>Welcome back, {user.fname}</h1>
          <p className="muted" style={{ marginBottom: 0 }}>{intro[user.user_type]}</p>
        </div>
      </div>

      <div className="dash-grid">
        {nav[user.user_type].map(([to, label, text]) => (
          <Link key={to} to={to} className="dash-card card-interactive">
            <div className="dash-card-top">
              <div className={`role-badge-icon ${user.user_type}`}>
                {iconFor(to)}
              </div>
              <ArrowRightIcon size={17} className="dash-card-arrow" />
            </div>
            <div>
              <h3>{label}</h3>
              <p className="muted caption" style={{ margin: 0 }}>{text}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
