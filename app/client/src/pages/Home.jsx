import { useAuth } from '../auth.jsx';
import { userTypeLabel } from '../components/Layout.jsx';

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
      <h1>Welcome, {user.fname}</h1>
      <p className="muted">{userTypeLabel[user.user_type]} dashboard · {intro[user.user_type]}</p>
    </section>
  );
}
