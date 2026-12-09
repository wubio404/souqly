import { useState } from 'react';
import { day, useLoad } from '../util.js';

const label = (key) => key.replaceAll('_', ' ');

const show = (v) => {
  if (v == null) return '—';
  if (typeof v === 'number') return v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (/^\d{4}-\d{2}-\d{2}T/.test(v)) return day(v);
  return String(v);
};

function Stats({ row }) {
  return (
    <div className="stats">
      {Object.entries(row).map(([k, v]) => (
        <div key={k} className="stat"><strong>{show(v)}</strong><span>{label(k)}</span></div>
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
    else setSort(c);
  };

  return (
    <>
      {filter && <input className="filter" placeholder="Filter rows" value={q} onChange={(e) => setQ(e.target.value)} />}
      <table>
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c} className="sortable" onClick={() => sortBy(c)}>
                {label(c)} {sort === c ? (desc ? '▼' : '▲') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((r, i) => <tr key={i}>{cols.map((c) => <td key={c}>{show(r[c])}</td>)}</tr>)}
        </tbody>
      </table>
    </>
  );
}

export default function Report({ name, title, detailed }) {
  const [rows, , error] = useLoad(`/reports/${name}`);

  return (
    <div className="card">
      <h3>{title}</h3>
      {error && <p className="error">{error}</p>}
      {rows && !rows.length && <p className="muted">No data yet.</p>}
      {rows?.length === 1 && !detailed && <Stats row={rows[0]} />}
      {rows?.length > 0 && (detailed || rows.length > 1) && <Table rows={rows} filter={detailed} />}
    </div>
  );
}
