import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { cart } from '../util.js';
import BackdropArtwork from './BackdropArtwork.jsx';
import { BrandMark, CartIcon, ChevronIcon } from './Icons.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export const userTypeLabel = {
  buyer: 'Buyer',
  business_owner: 'Business Owner',
  workshop_owner: 'Workshop Owner',
  admin: 'Admin',
};

export const nav = {
  guest: [['/brands', 'Shop', 'Browse local brands and products']],
  buyer: [
    ['/brands', 'Shop', 'Browse local brands and products'],
    ['/cart', 'Cart', 'Review your cart and check out'],
    ['/orders', 'My orders', 'Track, cancel or rate orders'],
    ['/profile', 'Account & Address', 'Delivery address and phone number'],
  ],
  business_owner: [
    ['/bo/brands', 'My brands', 'Your storefronts and products'],
    ['/bo/orders', 'Customer orders', 'Ship and deliver customer orders'],
    ['/equipment', 'Find machines', 'Search machines by type, job, city and rate'],
    ['/bo/requests', 'My requests', 'Review offers from workshops'],
    ['/bo/bookings', 'My bookings', 'Machines you booked'],
    ['/reports', 'Reports', 'Sales and storefront metrics'],
  ],
  workshop_owner: [
    ['/wo/workshops', 'Workshops', 'Your workshops, hours and stats'],
    ['/wo/availability', 'Availability', 'Publish open machine slots'],
    ['/wo/bookings', 'Bookings', 'Accept, complete and rate bookings'],
    ['/wo/requests', 'Open requests', 'Send offers to business owners'],
    ['/wo/rental-history', 'Rental history', 'Every booking of each machine'],
    ['/reports', 'Reports', 'Utilisation and machine revenue'],
  ],
  admin: [
    ['/admin/users', 'Users', 'Search, suspend or ban users'],
    ['/admin/admins/new', 'Create admin', 'Add another administrator'],
    ['/admin/complaints', 'Complaints', 'Review workshop complaints'],
    ['/admin/listings', 'Listings', 'Manage products and machines'],
    ['/admin/catalog', 'Machine types & jobs', 'Lists workshops and requests pick from'],
    ['/reports', 'Reports', 'Platform metrics'],
  ],
};

export function Wordmark() {
  return (
    <Link to="/" className="wordmark">
      <BrandMark size={26} />
      <span>SOUQLY</span>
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
        aria-label="Account"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="avatar-sm">{user.fname?.[0]?.toUpperCase() || 'U'}</span>
        <span className="account-name">{user.fname || 'Account'}</span>
        <ChevronIcon size={15} />
      </button>
      {open && (
        <div className="account-dropdown" role="menu">
          <div className="account-dropdown-head">
            <strong>{user.fname} {user.lname}</strong>
            <span className="muted caption">{userTypeLabel[user.user_type]}</span>
          </div>
          {user.user_type === 'buyer' && (
            <Link to="/profile" role="menuitem" onClick={() => setOpen(false)}>
              Account &amp; Address
            </Link>
          )}
          {user.user_type === 'business_owner' && (
            <Link to="/bo/profile" role="menuitem" onClick={() => setOpen(false)}>
              Account &amp; Trust score
            </Link>
          )}
          {user.user_type === 'workshop_owner' && (
            <Link to="/wo/profile" role="menuitem" onClick={() => setOpen(false)}>
              Account
            </Link>
          )}
          {user.user_type === 'admin' && (
            <Link to="/admin/profile" role="menuitem" onClick={() => setOpen(false)}>
              Account
            </Link>
          )}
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
  const { pathname } = useLocation();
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

  const isLanding = !user && pathname === '/';

  return (
    <div className="market-shell">
      <BackdropArtwork />
      <header className="market-header">
        <div className="market-header-inner">
          <div className="header-left">
            <Wordmark />
            <nav className="market-nav" aria-label="Primary">
              <NavLink to="/brands" className="market-nav-link">Shop</NavLink>
              {user && <NavLink to="/orders" className="market-nav-link">Orders</NavLink>}
              {user && (
                <NavLink to="/cart" className="market-nav-link cart-nav-link">
                  <CartIcon size={16} />
                  <span>Cart</span>
                  {cartCount > 0 && <span className="cart-count num">{cartCount}</span>}
                </NavLink>
              )}
            </nav>
          </div>
          <div className="header-right">
            <ThemeToggle />
            {user ? (
              <AccountMenu user={user} onLogout={onLogout} />
            ) : (
              <>
                <NavLink to="/login" className="market-nav-link">Log in</NavLink>
                <NavLink to="/signup" className="button small">Sign up</NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={`shell-layer ${isLanding ? 'market-main-full' : 'market-main'}`}>
        <Outlet />
      </main>

      <footer className="market-footer shell-layer">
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
          <span>&copy; {new Date().getFullYear()} SOUQLY</span>
        </div>
      </footer>
    </div>
  );
}

function WorkbenchShell({ user, onLogout }) {
  const { pathname } = useLocation();
  const [unseen, setUnseen] = useState({ orders: 0, bookings: 0 });

  useEffect(() => {
    let alive = true;
    const loadUnseen = () => {
      if (user.user_type !== 'business_owner' && user.user_type !== 'workshop_owner') return;
      api.get('/reviews/unseen')
        .then((res) => {
          if (alive && res) setUnseen({ orders: res.orders || 0, bookings: res.bookings || 0 });
        })
        .catch(() => {});
    };
    loadUnseen();
    const onFocus = () => loadUnseen();
    window.addEventListener('reviews:change', loadUnseen);
    window.addEventListener('focus', onFocus);
    return () => {
      alive = false;
      window.removeEventListener('reviews:change', loadUnseen);
      window.removeEventListener('focus', onFocus);
    };
  }, [user.user_id, user.user_type, pathname]);

  const hasDot = (to) => {
    if (user.user_type === 'business_owner') {
      if (to === '/bo/orders') return unseen.orders > 0;
      if (to === '/bo/bookings') return unseen.bookings > 0;
    }
    if (user.user_type === 'workshop_owner' && to === '/wo/bookings') {
      return unseen.bookings > 0;
    }
    return false;
  };

  return (
    <div className={`workbench-shell ${user.user_type}`}>
      <BackdropArtwork />
      <header className="workbench-top">
        <div className="workbench-bar">
          <div className="workbench-brand">
            <Wordmark />
          </div>
          <div className="header-right">
            <ThemeToggle />
            <AccountMenu user={user} onLogout={onLogout} />
          </div>
        </div>
        <nav className="workbench-subnav" aria-label="Workspace navigation">
          <div className="workbench-subnav-inner">
            {nav[user.user_type].map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/reports'}>
                <span className="subnav-link-inner">
                  <span>{label}</span>
                  {hasDot(to) && (
                    <span className="notif-dot" aria-label="Unseen reviews" title="Unseen review" />
                  )}
                </span>
              </NavLink>
            ))}
          </div>
        </nav>
      </header>
      <main className="workbench-main shell-layer">
        <Outlet />
      </main>
    </div>
  );
}

function ConsoleShell({ user, onLogout }) {
  return (
    <div className="console-shell">
      <BackdropArtwork />
      <aside className="console-side shell-layer">
        <div className="console-top-row">
          <Wordmark />
          <ThemeToggle />
        </div>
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
          <NavLink to="/admin/profile">Account</NavLink>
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
      <main className="console-main shell-layer">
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
