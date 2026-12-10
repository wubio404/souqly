import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import { BrandCard, CardSkeleton, MachineCard } from '../components/Cards.jsx';
import { ArrowRightIcon, GearIcon, StoreIcon, UserIcon } from '../components/Icons.jsx';
import PriceTag from '../components/PriceTag.jsx';
import Stars from '../components/Stars.jsx';
import useTitle from '../useTitle.js';

const FALLBACK_TYPES = [
  'Laser cutting',
  'CNC milling',
  '3D printing',
  'Embroidery',
  'Welding',
  'Woodworking',
  'Metal fabrication',
  'Textile printing',
];

const ROLES = [
  {
    key: 'buyer',
    cls: 'buyer',
    icon: <UserIcon size={20} />,
    title: 'Shop local brands',
    promise: 'Discover independent Egyptian makers in one unified cart.',
    bullets: [
      'Browse storefronts by craft and category',
      'Combine items from multiple brands in one checkout',
      'Track delivery and rate completed orders',
    ],
    cta: 'Start shopping',
    to: '/signup?type=buyer',
  },
  {
    key: 'business_owner',
    cls: 'brand',
    icon: <StoreIcon size={20} />,
    title: 'Run a brand',
    promise: 'Book workshop machines by the hour and sell your finished goods.',
    bullets: [
      'Search machines by capability, city and hourly rate',
      'Post production job requests to receive workshop offers',
      'Manage your storefronts, stock and customer orders',
    ],
    cta: 'Launch a brand',
    to: '/signup?type=business_owner',
  },
  {
    key: 'workshop_owner',
    cls: 'workshop',
    icon: <GearIcon size={20} />,
    title: 'List your workshop',
    promise: 'Turn idle machine hours into steady bookings from local brands.',
    bullets: [
      'Publish machines, supported jobs and hourly rates',
      'Open bookable time slots on your own schedule',
      'Respond to job requests and manage bookings cleanly',
    ],
    cta: 'List machines',
    to: '/signup?type=workshop_owner',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Workshops publish free hours',
    body: 'Workshop owners list machines, supported operations and open hourly slots.',
  },
  {
    num: '02',
    title: 'Brands book or request jobs',
    body: 'Brand owners reserve contiguous hours directly or invite offers for custom work.',
  },
  {
    num: '03',
    title: 'Goods hit storefronts',
    body: 'Finished small-batch products go straight into local brand catalogs.',
  },
  {
    num: '04',
    title: 'Buyers order and rate',
    body: 'Shoppers fill one cart across brands, pay and review delivered orders.',
  },
];

export default function Landing() {
  useTitle('Make it, rent it, sell it');
  const [types, setTypes] = useState(FALLBACK_TYPES);
  const [brands, setBrands] = useState(undefined);
  const [equipment, setEquipment] = useState(undefined);

  useEffect(() => {
    let alive = true;
    api.get('/catalog/equipment-types')
      .then((res) => {
        if (alive && Array.isArray(res) && res.length) {
          setTypes(res.map((t) => (typeof t === 'string' ? t : t.type_name)).filter(Boolean));
        }
      })
      .catch(() => {});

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
        <div className="landing-container hero-split">
          <div>
            <span className="eyebrow-pill">Cairo&apos;s workshop &amp; brand marketplace</span>
            <h1 className="hero-title">Make it. Rent it. Sell it.</h1>
            <p className="hero-sub">
              Workshops rent out idle machines by the hour, local brands produce and launch storefronts, and buyers shop independent makers in one cart.
            </p>
            <div className="hero-actions">
              <Link to="/signup" className="button">
                Get started <ArrowRightIcon size={17} />
              </Link>
              <Link to="/brands" className="button secondary">
                Browse local brands
              </Link>
            </div>
          </div>

          <div className="hero-showcase dot-grid" aria-label="Marketplace preview">
            <div className="showcase-card">
              <div className="showcase-card-head">
                <div>
                  <span className="showcase-kicker">Machine Booking</span>
                  <h3 style={{ margin: '0.2rem 0 0' }}>Precision CO2 Laser Cutter</h3>
                  <small className="muted">Industrial District, Cairo</small>
                </div>
                <PriceTag value={180} unit="/ hr" />
              </div>
              <div className="showcase-slots" aria-hidden="true">
                <span className="slot-pill-demo">09:00–11:00</span>
                <span className="slot-pill-demo on">11:00–13:00</span>
                <span className="slot-pill-demo">14:00–16:00</span>
              </div>
            </div>

            <div className="showcase-card offset">
              <div className="showcase-card-head">
                <div>
                  <span className="showcase-kicker">Local Brand Product</span>
                  <h3 style={{ margin: '0.2rem 0 0' }}>Stoneware Pour-Over Set</h3>
                  <div style={{ marginTop: '0.25rem' }}>
                    <Stars rating={4.9} count={18} />
                  </div>
                </div>
                <span className="badge available">In stock</span>
              </div>
              <div className="showcase-card-head" style={{ alignItems: 'center' }}>
                <PriceTag value={420} />
                <span className="muted caption">Small-batch ceramics</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cap-band" aria-label="Machine capabilities">
        <div className="cap-track">
          {types.map((t, i) => (
            <span key={`a-${i}`} className="cap-pill">{t}</span>
          ))}
          <span className="cap-track-dup" style={{ display: 'contents' }} aria-hidden="true">
            {types.map((t, i) => (
              <span key={`b-${i}`} className="cap-pill">{t}</span>
            ))}
          </span>
        </div>
      </section>

      <section className="landing-section">
        <div className="landing-container">
          <div className="section-head">
            <div>
              <h2>Three ways in</h2>
              <p className="muted">Pick the role that fits how you make, rent or shop.</p>
            </div>
          </div>
          <div className="roles-grid">
            {ROLES.map((r) => (
              <article key={r.key} className={`role-entry-card ${r.cls}`}>
                <div className={`role-badge-icon ${r.key}`}>{r.icon}</div>
                <div>
                  <h3>{r.title}</h3>
                  <p className="muted">{r.promise}</p>
                </div>
                <ul className="role-bullets">
                  {r.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
                <Link to={r.to} className="button secondary">
                  {r.cta} <ArrowRightIcon size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section" style={{ paddingTop: 0 }}>
        <div className="landing-container">
          <div className="section-head">
            <div>
              <h2>How it works</h2>
              <p className="muted">From idle workshop capacity to your doorstep.</p>
            </div>
          </div>
          <div className="steps-grid">
            {STEPS.map((s) => (
              <div key={s.num} className="how-card">
                <div className="how-num">{s.num}</div>
                <h3>{s.title}</h3>
                <p className="muted">{s.body}</p>
              </div>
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
                  <div>
                    <h2>Fresh from the souq</h2>
                    <p className="muted">Independent local brands open for orders.</p>
                  </div>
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
                  <div>
                    <h2>Machines ready to book</h2>
                    <p className="muted">Hourly equipment from verified workshops.</p>
                  </div>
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

      <section className="closing-cta-wrap">
        <div className="closing-cta">
          <div>
            <h2>Got a machine sitting idle? Ready to launch a product?</h2>
            <p>Join workshops, brands and buyers across Cairo in under a minute.</p>
          </div>
          <Link to="/signup" className="button">
            Create your account <ArrowRightIcon size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}
