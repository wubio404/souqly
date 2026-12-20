import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import {
  CartIcon,
  ClockIcon,
  GearIcon,
  MapPinIcon,
  ShieldIcon,
  StoreIcon,
  TruckIcon,
  UserIcon,
} from '../components/Icons.jsx';
import { nav } from '../components/Layout.jsx';
import useTitle from '../useTitle.js';

const subtitleFor = {
  buyer: 'Browse local brands, manage your cart, and track orders.',
  business_owner: 'Manage your storefronts, customer orders, and machine bookings.',
  workshop_owner: 'Manage your workshops, machines, availability, and bookings.',
  admin: 'Moderate users, complaints, listings, and platform reports.',
};

const iconFor = (to) => {
  const props = { size: 19, strokeWidth: 1.6 };
  if (to.includes('cart')) return <CartIcon {...props} />;
  if (to.includes('profile')) return <MapPinIcon {...props} />;
  if (to.includes('orders')) return <TruckIcon {...props} />;
  if (to.includes('brands')) return <StoreIcon {...props} />;
  if (to.includes('equipment') || to.includes('workshops')) return <GearIcon {...props} />;
  if (to.includes('availability') || to.includes('bookings') || to.includes('rental')) return <ClockIcon {...props} />;
  if (to.includes('admin')) return <ShieldIcon {...props} />;
  return <UserIcon {...props} />;
};

export default function Home() {
  useTitle('Home');
  const { user } = useAuth();
  const [alerts, setAlerts] = useState({});

  useEffect(() => {
    let alive = true;
    const loadAlerts = () => {
      if (user?.user_type === 'business_owner' || user?.user_type === 'workshop_owner') {
        api.get('/reviews/unseen')
          .then((res) => {
            if (!alive || !res) return;
            if (user.user_type === 'business_owner') {
              setAlerts({
                '/bo/orders': (res.orders || 0) > 0,
                '/bo/bookings': (res.bookings || 0) > 0,
              });
            } else {
              setAlerts({
                '/wo/bookings': (res.bookings || 0) > 0,
              });
            }
          })
          .catch(() => {});
      } else {
        setAlerts({});
      }
    };

    loadAlerts();
    window.addEventListener('reviews:change', loadAlerts);
    return () => {
      alive = false;
      window.removeEventListener('reviews:change', loadAlerts);
    };
  }, [user?.user_id, user?.user_type]);

  return (
    <section className="home-section">
      <div className="home-greeting">
        <h1 className="home-title" tabIndex={-1}>Welcome back, {user.fname}</h1>
        <p className="home-sub">
          <span className="home-sub-bar" aria-hidden="true" />
          <span>{subtitleFor[user.user_type]}</span>
        </p>
      </div>

      <div className="dash-grid">
        {nav[user.user_type].map(([to, label]) => (
          <Link key={to} to={to} className="dash-card">
            <span className="dash-card-icon" aria-hidden="true">
              {iconFor(to)}
            </span>
            <span className="dash-card-divider" aria-hidden="true" />
            <span className="dash-card-title">{label}</span>
            {alerts[to] && (
              <span className="notif-dot dash-card-dot" aria-label="New reviews received" title="Review received" />
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
