import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import { BrandCard, CardSkeleton, MachineCard } from '../components/Cards.jsx';
import { ArrowRightIcon, GearIcon, StoreIcon, UserIcon } from '../components/Icons.jsx';
import useTitle from '../useTitle.js';

const ROLES = [
  {
    key: 'buyer',
    cls: 'buyer',
    icon: <UserIcon size={20} />,
    title: 'Shop local brands',
    promise: 'Browse storefronts and check out in one cart.',
    to: '/signup?type=buyer',
  },
  {
    key: 'business_owner',
    cls: 'brand',
    icon: <StoreIcon size={20} />,
    title: 'Run a brand',
    promise: 'Rent machines by the hour and sell your products.',
    to: '/signup?type=business_owner',
  },
  {
    key: 'workshop_owner',
    cls: 'workshop',
    icon: <GearIcon size={20} />,
    title: 'List your workshop',
    promise: 'Publish open machine hours and accept bookings.',
    to: '/signup?type=workshop_owner',
  },
];

export default function Landing() {
  useTitle('Make it, rent it, sell it');
  const [brands, setBrands] = useState(undefined);
  const [equipment, setEquipment] = useState(undefined);

  useEffect(() => {
    let alive = true;

    api.get('/catalog/brands')
      .then((res) => {
        if (alive) setBrands(Array.isArray(res) ? res.slice(0, 4) : []);
      })
      .catch(() => {
        if (alive) setBrands([]);
      });

    api.get('/catalog/equipment')
      .then((res) => {
        if (alive) setEquipment(Array.isArray(res) ? res.slice(0, 4) : []);
      })
      .catch(() => {
        if (alive) setEquipment([]);
      });

    return () => { alive = false; };
  }, []);

  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="hero-centered">
          <h1 className="hero-title" tabIndex={-1}>Make it. Rent it. Sell it.</h1>
          <p className="hero-sub">
            Workshops, local brands, and buyers in one marketplace.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="button hero-cta-primary">
              Get started <ArrowRightIcon size={17} />
            </Link>
            <Link to="/brands" className="button hero-cta-secondary">
              Browse local brands
            </Link>
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="landing-container">
          <div className="section-head">
            <h2>Three ways in</h2>
          </div>
          <div className="roles-grid">
            {ROLES.map((r) => (
              <Link key={r.key} to={r.to} className={`role-entry-card card-interactive ${r.cls}`}>
                <div className={`role-badge-icon ${r.key}`}>{r.icon}</div>
                <div>
                  <h3>{r.title}</h3>
                  <p className="muted">{r.promise}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {(brands === undefined || brands.length > 0 || equipment === undefined || equipment.length > 0) && (
        <section className="landing-section" style={{ paddingTop: 0 }}>
          <div className="landing-container" style={{ display: 'grid', gap: '3rem' }}>
            {brands === undefined && (
              <div>
                <div className="section-head">
                  <h2>Fresh from the souq</h2>
                </div>
                <CardSkeleton count={4} ratio="4/3" />
              </div>
            )}

            {brands && brands.length > 0 && (
              <div>
                <div className="section-head">
                  <h2>Fresh from the souq</h2>
                  <Link to="/brands" className="button subtle">
                    See all <ArrowRightIcon size={16} />
                  </Link>
                </div>
                <div className="market-grid">
                  {brands.map((b) => <BrandCard key={b.store_id} brand={b} />)}
                </div>
              </div>
            )}

            {equipment === undefined && brands !== undefined && (
              <div>
                <div className="section-head">
                  <h2>Machines ready to book</h2>
                </div>
                <CardSkeleton count={4} ratio="4/3" />
              </div>
            )}

            {equipment && equipment.length > 0 && (
              <div>
                <div className="section-head">
                  <h2>Machines ready to book</h2>
                  <Link to="/equipment" className="button subtle">
                    See all <ArrowRightIcon size={16} />
                  </Link>
                </div>
                <div className="market-grid">
                  {equipment.map((m) => <MachineCard key={m.eid} machine={m} variant="grid" />)}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
