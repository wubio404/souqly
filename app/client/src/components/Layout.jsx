import { NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';

export const userTypeLabel = {
  buyer: 'Buyer',
  business_owner: 'Business Owner',
  workshop_owner: 'Workshop Owner',
  admin: 'Admin',
};

// Add links here as features land (see spec/03-features.md).
const nav = {
  buyer: [],
  business_owner: [],
  workshop_owner: [],
  admin: [['/admin/users', 'Users'], ['/admin/admins/new', 'Create admin']],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="shell">
      <header>
        <NavLink to="/" className="brand">SOUQLY</NavLink>
        <nav>
          {(nav[user.user_type] ?? []).map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
        </nav>
        <div className="account">
          <span>{user.fname} · {userTypeLabel[user.user_type]}</span>
          <NavLink to="/account/password">Change password</NavLink>
          <button className="link" onClick={() => logout().then(() => navigate('/login'))}>Log out</button>
        </div>
      </header>
      <main><Outlet /></main>
    </div>
  );
}
