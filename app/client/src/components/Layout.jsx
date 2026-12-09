import { NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';

export const userTypeLabel = {
  buyer: 'Buyer',
  business_owner: 'Business Owner',
  workshop_owner: 'Workshop Owner',
  admin: 'Admin',
};

const nav = {
  guest: [['/brands', 'Shop']],
  buyer: [['/brands', 'Shop'], ['/cart', 'Cart'], ['/orders', 'My orders'], ['/profile', 'My address']],
  business_owner: [
    ['/bo/brands', 'My brands'],
    ['/bo/orders', 'Orders'],
    ['/equipment', 'Find machines'],
    ['/bo/requests/new', 'New request'],
    ['/bo/requests', 'My requests'],
    ['/bo/bookings', 'My bookings'],
    ['/reports', 'Reports'],
  ],
  workshop_owner: [
    ['/wo/workshops', 'Workshops'],
    ['/wo/equipment', 'Machines'],
    ['/wo/availability', 'Availability'],
    ['/wo/bookings', 'Bookings'],
    ['/wo/requests', 'Open requests'],
    ['/reports', 'Reports'],
  ],
  admin: [
    ['/admin/users', 'Users'],
    ['/admin/admins/new', 'Create admin'],
    ['/admin/complaints', 'Complaints'],
    ['/admin/listings', 'Listings'],
    ['/reports', 'Reports'],
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (user === undefined) return null;

  return (
    <div className="shell">
      <header>
        <NavLink to="/" className="brand">SOUQLY</NavLink>
        <nav>
          {nav[user ? user.user_type : 'guest'].map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
        </nav>
        {user ? (
          <div className="account">
            <span>{user.fname} · {userTypeLabel[user.user_type]}</span>
            <NavLink to="/account/password">Change password</NavLink>
            <button className="link" onClick={() => logout().then(() => navigate('/login'))}>Log out</button>
          </div>
        ) : (
          <div className="account">
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/signup">Sign up</NavLink>
          </div>
        )}
      </header>
      <main><Outlet /></main>
    </div>
  );
}
