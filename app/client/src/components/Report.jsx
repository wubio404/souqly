import { useState } from 'react';
import useRefreshOnFocus from '../hooks/useRefreshOnFocus.js';
import { day, money, useLoad } from '../util.js';
import { AlertIcon, ChevronIcon, StarIcon } from './Icons.jsx';
import { trustTier } from './TrustScore.jsx';

const NAMES = {
  pname: 'Product',
  wname: 'Workshop',
  model: 'Machine',
  type_name: 'Machine type',
  brand_name: 'Brand',
  owner_name: 'Owner',
  name: 'Owner',
  user_type: 'Role',
  new_last_30_days: 'New (30d)',
  utilisation_pct: 'Utilisation',
  acceptance_rate_pct: 'Accept rate',
  avg_offers_per_request: 'Avg offers / req',
  avg_proposed_price: 'Avg proposed',
  avg_max_budget: 'Avg max budget',
  avg_open_days: 'Avg open days',
  avg_hours: 'Avg hours',
  avg_value: 'Avg value',
  avg_rating: 'Rating',
  avg_order: 'Avg order',
  min_order: 'Min order',
  max_order: 'Max order',
  min_price: 'Min price',
  max_price: 'Max price',
  avg_price: 'Avg price',
  min_rate: 'Min rate',
  max_rate: 'Max rate',
  avg_rate: 'Avg rate',
  hours_rented: 'Hours',
  units_sold: 'Units',
  published_hours: 'Published hrs',
  booked_hours: 'Booked hrs',
  trust_score: 'Trust',
};

const ENUM_LABELS = {
  business_owner: 'Business owner',
  workshop_owner: 'Workshop owner',
  buyer: 'Buyer',
  admin: 'Admin',
};

const label = (key) =>
  NAMES[key] ??
  key
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

const isNumericCol = (key) => {
  const col = key.toLowerCase();
  return (
    col.endsWith('pct') ||
    col.endsWith('_days') ||
    col.endsWith('_hours') ||
    col.endsWith('_rating') ||
    col.endsWith('_score') ||
    col.endsWith('_order') ||
    col.endsWith('_price') ||
    col.endsWith('_rate') ||
    col.endsWith('_value') ||
    /^(orders|revenue|users|new_last_30_days|products|equipment|bookings|reviews|requests|offers|open|resolved|dismissed|units_sold|hours_rented|completed|cancelled|complaints|avg_offers_per_request)$/.test(col)
  );
};

function formatValue(key, v) {
  if (v == null) return '—';
  const col = key.toLowerCase();

  if (col === 'status' && typeof v === 'string') {
    return <span className={`badge ${v}`}>{v.replaceAll('_', ' ')}</span>;
  }

  if (col === 'user_type' && typeof v === 'string') {
    return ENUM_LABELS[v] ?? v.replaceAll('_', ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  if (col === 'kind' && typeof v === 'string') {
    return v.replaceAll('_', ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  if (col === 'trust_score') {
    const tier = trustTier(v);
    if (tier.score == null) return <span className="trust-badge none">—</span>;
    return <span className={`trust-badge ${tier.tone} num`}>{tier.score}/100</span>;
  }

  if (col === 'avg_rating' || col.endsWith('_rating')) {
    const n = Number(v);
    if (!Number.isNaN(n)) {
      return (
        <span className="report-rating">
          <StarIcon size={13} filled className="star-on" />
          <span className="num">{n.toFixed(1)}</span>
        </span>
      );
    }
  }

  if (col.endsWith('pct')) {
    const n = Number(v);
    if (!Number.isNaN(n) && v !== '') {
      return (
        <span className="num">
          {n.toLocaleString(undefined, { maximumFractionDigits: 1 })}%
        </span>
      );
    }
  }

  if (/price|revenue|total|amount|budget|_order$|_value$|_rate$/.test(col)) {
    if (!Number.isNaN(Number(v)) && v !== '') {
      return <span className="num">{money(v)}</span>;
    }
  }

  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}(T|\s|$)/.test(v)) {
    return <span className="num">{day(v)}</span>;
  }

  if (typeof v === 'number') {
    return <span className="num">{v.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>;
  }

  return String(v);
}

function Stats({ row, compact }) {
  const count = Object.keys(row).length;
  return (
    <div className={`report-tiles${compact ? ' is-compact' : ''}`} data-count={count}>
      {Object.entries(row).map(([k, v]) => (
        <div key={k} className="stat-tile">
          <span className="stat-tile-label">{label(k)}</span>
          <div className="stat-tile-val">{formatValue(k, v)}</div>
          {k.toLowerCase().endsWith('pct') && v != null && (
            <span className="stat-bar" aria-hidden="true">
              <span style={{ width: `${Math.min(100, Math.max(0, Number(v) || 0))}%` }} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function Table({ rows, filter, compact }) {
  const [sort, setSort] = useState('');
  const [desc, setDesc] = useState(true);
  const [q, setQ] = useState('');
  const cols = Object.keys(rows[0]);

  let shown = rows.filter((r) => Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()));
  if (sort) {
    shown = [...shown].sort((a, b) => {
      if (a[sort] === b[sort]) return 0;
      const av = a[sort];
      const bv = b[sort];
      if (av == null) return 1;
      if (bv == null) return -1;
      const an = Number(av);
      const bn = Number(bv);
      if (!Number.isNaN(an) && !Number.isNaN(bn) && av !== '' && bv !== '') {
        return (an > bn ? 1 : -1) * (desc ? -1 : 1);
      }
      return (String(av).localeCompare(String(bv))) * (desc ? -1 : 1);
    });
  }

  const sortBy = (c) => {
    if (c === sort) setDesc(!desc);
    else {
      setSort(c);
      setDesc(true);
    }
  };

  return (
    <>
      {filter && (
        <input
          className="filter report-filter"
          placeholder="Filter rows…"
          aria-label="Filter report rows"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      )}
      <div className={`table-wrap report-table-wrap${compact ? ' is-compact' : ''}`}>
        <table className={`report-table${compact ? ' is-compact' : ''}`}>
          <thead>
            <tr>
              {cols.map((c) => {
                const numeric = isNumericCol(c);
                return (
                  <th
                    key={c}
                    className={`sortable${numeric ? ' is-num' : ''}`}
                    aria-sort={sort === c ? (desc ? 'descending' : 'ascending') : 'none'}
                    onClick={() => sortBy(c)}
                  >
                    <span className="sort-btn-inner">
                      <span>{label(c)}</span>
                      <ChevronIcon
                        size={13}
                        direction={sort === c && !desc ? 'up' : 'down'}
                        className={sort === c ? '' : 'sort-icon-idle'}
                      />
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i}>
                {cols.map((c) => (
                  <td key={c} className={isNumericCol(c) ? 'is-num' : undefined}>
                    {formatValue(c, r[c])}
                  </td>
                ))}
              </tr>
            ))}
            {!shown.length && (
              <tr>
                <td colSpan={cols.length} className="muted">No matching rows.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function Report({ name, title, subtitle, detailed, compact }) {
  const [rows, load, error, errorStatus] = useLoad(`/reports/${name}`);
  useRefreshOnFocus(load);

  return (
    <div className={`card report-card${compact ? ' is-compact' : ''}`}>
      <div className="report-card-head">
        <div>
          <h3>{title}</h3>
          {subtitle && <p className="muted caption">{subtitle}</p>}
        </div>
      </div>
      {error && (
        <div className={errorStatus === 404 ? 'alert-info' : 'alert-error'} role="alert" style={{ marginBottom: 0 }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorStatus === 404 ? 'This section is waiting for the backend endpoint.' : error}</span>
        </div>
      )}
      {!rows && !error && <div className="skeleton" style={{ height: 84 }} />}
      {rows && !rows.length && <p className="muted caption" style={{ margin: 0 }}>No data yet.</p>}
      {rows?.length === 1 && !detailed && <Stats row={rows[0]} compact={compact} />}
      {rows?.length > 0 && (detailed || rows.length > 1) && (
        <Table rows={rows} filter={detailed} compact={compact} />
      )}
    </div>
  );
}
