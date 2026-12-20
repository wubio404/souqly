import { useState } from 'react';
import useRefreshOnFocus from '../hooks/useRefreshOnFocus.js';
import { day, money, useLoad } from '../util.js';
import { AlertIcon, ChevronIcon, StarIcon } from './Icons.jsx';

const NAMES = {
  pname: 'Product', wname: 'Workshop', model: 'Machine', type_name: 'Machine type', brand_name: 'Brand',
  owner_name: 'Owner', user_type: 'Role', utilisation_pct: 'Utilisation %', acceptance_rate_pct: 'Acceptance rate %',
};
const label = (key) =>
  (NAMES[key] ?? key)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

function formatValue(key, v) {
  if (v == null) return '—';
  const col = key.toLowerCase();

  if (col === 'avg_rating' || col.endsWith('_rating')) {
    const n = Number(v);
    if (!Number.isNaN(n)) {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
          <StarIcon size={14} filled className="star-on" />
          <span className="mono">{n.toFixed(1)}</span>
        </span>
      );
    }
  }

  if (col.endsWith('pct')) {
    const n = Number(v);
    if (!Number.isNaN(n) && v !== '') {
      return (
        <span className="mono">
          {n.toLocaleString(undefined, { maximumFractionDigits: 2 })}%
        </span>
      );
    }
  }

  if (/price|revenue|total|amount|budget|_order$|_value$|_rate$/.test(col)) {
    if (!Number.isNaN(Number(v)) && v !== '') {
      return <span className="mono">{money(v)}</span>;
    }
  }

  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}(T|\s|$)/.test(v)) {
    return <span className="mono">{day(v)}</span>;
  }

  if (typeof v === 'number') {
    return <span className="mono">{v.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>;
  }

  return String(v);
}

function Stats({ row }) {
  return (
    <div className="report-tiles">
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

function Table({ rows, filter }) {
  const [sort, setSort] = useState('');
  const [desc, setDesc] = useState(true);
  const [q, setQ] = useState('');
  const cols = Object.keys(rows[0]);

  let shown = rows.filter((r) => Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()));
  if (sort) {
    shown = [...shown].sort((a, b) => {
      if (a[sort] === b[sort]) return 0;
      return (a[sort] > b[sort] ? 1 : -1) * (desc ? -1 : 1);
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
          className="filter"
          placeholder="Filter rows"
          aria-label="Filter report rows"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      )}
      <div className="table-wrap" style={{ marginBottom: 0 }}>
        <table>
          <thead>
            <tr>
              {cols.map((c) => (
                <th
                  key={c}
                  className="sortable"
                  aria-sort={sort === c ? (desc ? 'descending' : 'ascending') : 'none'}
                  onClick={() => sortBy(c)}
                >
                  <span className="sort-btn-inner">
                    <span>{label(c)}</span>
                    <ChevronIcon
                      size={14}
                      direction={sort === c && !desc ? 'up' : 'down'}
                      className={sort === c ? '' : 'sort-icon-idle'}
                    />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i}>
                {cols.map((c) => (
                  <td key={c}>{formatValue(c, r[c])}</td>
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

export default function Report({ name, title, detailed }) {
  const [rows, load, error, errorStatus] = useLoad(`/reports/${name}`);
  useRefreshOnFocus(load);

  return (
    <div className="card">
      <h3 style={{ marginBottom: '0.85rem' }}>{title}</h3>
      {error && (
        <div className={errorStatus === 404 ? 'alert-info' : 'alert-error'} role="alert" style={{ marginBottom: 0 }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorStatus === 404 ? 'This section is waiting for the backend endpoint.' : error}</span>
        </div>
      )}
      {!rows && !error && <div className="skeleton" style={{ height: 96 }} />}
      {rows && !rows.length && <p className="muted caption" style={{ margin: 0 }}>No data yet.</p>}
      {rows?.length === 1 && !detailed && <Stats row={rows[0]} />}
      {rows?.length > 0 && (detailed || rows.length > 1) && <Table rows={rows} filter={detailed} />}
    </div>
  );
}
