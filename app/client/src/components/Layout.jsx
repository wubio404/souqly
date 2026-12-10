import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';
import { cart } from '../util.js';
import { CartIcon, ChevronIcon, SearchIcon } from './Icons.jsx';

export const userTypeLabel = {
  buyer: 'Buyer',
  business_owner: 'Business Owner',
  workshop_owner: 'Workshop Owner',
  admin: 'Admin',
};

const roleShellLabel = {
  buyer: 'Buyer',
  business_owner: 'Brand Owner',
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

function Wordmark() {
  return (
    <Link to="/" className="wordmark">
      <span className="wordmark-mark" aria-hidden="true" />
      SOUQLY
    </Link>
  );
}

function AccountMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className="account-menu" ref={ref}>
      <button
        type="button"
        className="account-trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="avatar-sm">{user.fname?.[0]?.toUpperCase() || 'U'}</span>
        <span className="account-name">{user.fname}</span>
        <ChevronIcon size={15} />
      </button>
      {open && (
        <div className="account-dropdown" role="menu">
          <div className="account-dropdown-head">
            <strong>{user.fname} {user.lname}</strong>
            <span className="muted caption">{userTypeLabel[user.user_type]}</span>
          </div>
          <Link to="/account/password" role="menuitem" onClick={() => setOpen(false)}>
            Change password
          </Link>
          <button
            type="button"
            className="menu-item danger-text"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

function MarketShell({ user, onLogout }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [q, setQ] = useState('');
  const [cartCount, setCartCount] = useState(() =>
    cart.get().reduce((sum, item) => sum + (item.qty || 1), 0),
  );

  useEffect(() => {
    const update = () => {
      setCartCount(cart.get().reduce((sum, item) => sum + (item.qty || 1), 0));
    };
    window.addEventListener('cart:change', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('cart:change', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  const search = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/brands?q=${encodeURIComponent(term)}` : '/brands');
  };

  const isLanding = !user && pathname === '/';

  return (
    <div className="market-shell">
      <header className="market-header">
        <div className="market-header-inner">
          <Wordmark />
          <form className="market-search" onSubmit={search} role="search">
            <SearchIcon size={16} className="market-search-icon" />
            <input
              type="search"
              aria-label="Search local brands"
              placeholder="Search local brands..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </form>
          <nav className="market-nav" aria-label="Primary">
            <NavLink to="/brands" className="market-nav-link">Shop</NavLink>
            {user ? (
              <>
                <NavLink to="/orders" className="market-nav-link">Orders</NavLink>
                <NavLink to="/profile" className="market-nav-link">Address</NavLink>
                <NavLink to="/cart" className="button cart-btn">
                  <CartIcon size={16} />
                  <span>Cart</span>
                  <span className="cart-count">{cartCount}</span>
                </NavLink>
                <AccountMenu user={user} onLogout={onLogout} />
              </>
            ) : (
              <>
                <NavLink to="/login" className="button subtle small">Log in</NavLink>
                <NavLink to="/signup" className="button small">Sign up</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className={isLanding ? 'market-main-full' : 'market-main'}>
        <Outlet />
      </main>

      <footer className="market-footer">
        <div className="market-footer-inner">
          <div>
            <Wordmark />
            <p className="market-footer-tag">Make it, rent it, sell it.</p>
          </div>
          <div className="market-footer-links">
            <Link to="/brands">Shop</Link>
            {!user && <Link to="/signup">Sign up</Link>}
            {!user && <Link to="/login">Log in</Link>}
            {user && <Link to="/orders">Orders</Link>}
            {user && <Link to="/cart">Cart</Link>}
          </div>
        </div>
        <div className="market-footer-bottom">
          <span>Cairo University, Database course, Team 16</span>
          <span>Egypt · EGP</span>
        </div>
      </footer>
    </div>
  );
}

function WorkbenchShell({ user, onLogout }) {
  return (
    <div className={`workbench-shell ${user.user_type}`}>
      <header className="workbench-top">
        <div className="workbench-bar">
          <div className="workbench-brand">
            <Wordmark />
            <span className={`role-pill ${user.user_type}`}>
              {roleShellLabel[user.user_type]}
            </span>
          </div>
          <AccountMenu user={user} onLogout={onLogout} />
        </div>
        <nav className="workbench-subnav" aria-label="Workspace navigation">
          <div className="workbench-subnav-inner">
            {nav[user.user_type].map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/reports'}>
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>
      <main className="workbench-main">
        <Outlet />
      </main>
    </div>
  );
}

function ConsoleShell({ user, onLogout }) {
  return (
    <div className="console-shell">
      <aside className="console-side">
        <Wordmark />
        <div className="console-section">Admin Console</div>
        <nav className="console-nav" aria-label="Admin navigation">
          {nav.admin.map(([to, label]) => (
            <NavLink key={to} to={to} end>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="console-foot">
          <div className="console-who">
            <span className="avatar-sm">{user.fname?.[0]?.toUpperCase() || 'A'}</span>
            <div>
              <strong>{user.fname} {user.lname}</strong>
              <small className="muted" style={{ display: 'block' }}>{userTypeLabel.admin}</small>
            </div>
          </div>
          <NavLink to="/account/password">Change password</NavLink>
          <button
            type="button"
            className="link danger"
            style={{ justifySelf: 'start' }}
            onClick={onLogout}
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="console-main">
        <Outlet />
      </main>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (user === undefined) return null;

  const handleLogout = async () => {
    cart.clear();
    await logout();
    navigate('/login');
  };

  if (user?.user_type === 'admin') {
    return <ConsoleShell user={user} onLogout={handleLogout} />;
  }
  if (user?.user_type === 'business_owner' || user?.user_type === 'workshop_owner') {
    return <WorkbenchShell user={user} onLogout={handleLogout} />;
  }
  return <MarketShell user={user} onLogout={handleLogout} />;
}
