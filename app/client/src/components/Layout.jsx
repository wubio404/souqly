import { NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';

export const userTypeLabel = {
  buyer: 'Buyer',
  business_owner: 'Business Owner',
  workshop_owner: 'Workshop Owner',
  admin: 'Admin',
};

export const nav = {
  guest: [['/brands', 'Shop', 'Browse local brands and their products']],
  buyer: [
    ['/brands', 'Shop', 'Browse local brands and their products'],
    ['/cart', 'Cart', 'Review your cart and check out'],
    ['/orders', 'My orders', 'Track, cancel or rate your orders'],
    ['/profile', 'My address', 'Where we deliver your orders'],
  ],
  business_owner: [
    ['/bo/brands', 'My brands', 'Your storefronts and their products'],
    ['/bo/orders', 'Customer orders', 'Ship and deliver what customers bought'],
    ['/equipment', 'Find machines', 'Search machines by type, job, city and price'],
    ['/bo/requests/new', 'New request', 'Describe a job and get machine suggestions'],
    ['/bo/requests', 'My requests', 'See offers from workshops'],
    ['/bo/bookings', 'My bookings', 'Machines you booked'],
    ['/reports', 'Reports', 'Sales and top products'],
  ],
  workshop_owner: [
    ['/wo/workshops', 'Workshops', 'Your workshops, hours and stats'],
    ['/wo/equipment', 'Machines', 'Add machines and the jobs they can do'],
    ['/wo/availability', 'Availability', 'Publish when your machines are free'],
    ['/wo/bookings', 'Bookings', 'Accept, complete and rate bookings'],
    ['/wo/requests', 'Open requests', 'Send offers to business owners'],
    ['/reports', 'Reports', 'Utilisation and machine revenue'],
  ],
  admin: [
    ['/admin/users', 'Users', 'Search, suspend or ban users'],
    ['/admin/admins/new', 'Create admin', 'Add another administrator'],
    ['/admin/complaints', 'Complaints', 'Review complaints from workshops'],
    ['/admin/listings', 'Listings', 'Unlist products and machines'],
    ['/reports', 'Reports', 'Platform statistics'],
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (user === undefined) return null;

  return (
    <div className="shell">
      <aside className="side">
        <NavLink to="/" className="logo">SOUQ<span>LY</span></NavLink>
        <nav>
          {nav[user ? user.user_type : 'guest'].map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
        </nav>
        {user ? (
          <div className="me">
            <div className="who">
              <div className="avatar">{user.fname[0]}</div>
              <div>{user.fname} {user.lname}<small>{userTypeLabel[user.user_type]}</small></div>
            </div>
            <NavLink to="/account/password">Change password</NavLink>
            <button className="link" style={{ justifySelf: 'start' }} onClick={() => logout().then(() => navigate('/login'))}>Log out</button>
          </div>
        ) : (
          <div className="me">
            <NavLink to="/login" className="button">Log in</NavLink>
            <NavLink to="/signup">Create an account</NavLink>
          </div>
        )}
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
