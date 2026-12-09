import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import { act, methods, money, stars, useLoad, when } from '../../util.js';

function Offers({ request, reload }) {
  const [offers, load] = useLoad(`/bo/requests/${request.request_id}/offers`);
  const [method, setMethod] = useState('card');
  if (!offers) return <p className="muted">Loading…</p>;
  if (!offers.length) return <p className="muted">No offers yet.</p>;

  const done = () => { load(); reload(); };
  const accept = (o) => {
    if (confirm(`Accept the offer from ${o.wname} for ${money(o.total_price)}?`)) act(() => api.post(`/bo/offers/${o.offer_id}/accept`, { method }), done);
  };

  return (
    <>
      <label className="toolbar">Pay accepted offers with
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          {methods.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </label>
      <table>
        <thead><tr><th>Workshop</th><th>Machine</th><th>When</th><th>Price</th><th>Message</th><th>Status</th><th /></tr></thead>
        <tbody>
          {offers.map((o) => (
            <tr key={o.offer_id}>
              <td>{o.wname}, {o.city}<br /><small className="muted">{o.workshop_owner_name} · {stars(o.workshop_owner_rating)}</small></td>
              <td>{o.model}<br /><small className="muted">{o.type_name}</small></td>
              <td>{when(o.proposed_start)}<br />to {when(o.proposed_end)}</td>
              <td>{money(o.proposed_price_per_hour)} / h<br /><small className="muted">total {money(o.total_price)}</small></td>
              <td>{o.message}</td>
              <td><span className={`badge ${o.status}`}>{o.status}</span></td>
              <td className="actions">
                {o.status === 'pending' && request.status === 'open' && (
                  <>
                    <button className="link" onClick={() => accept(o)}>Accept</button>
                    <button className="link danger" onClick={() => act(() => api.post(`/bo/offers/${o.offer_id}/reject`), done)}>Reject</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Request({ r, reload }) {
  const [open, setOpen] = useState(false);
  const title = r.request_purpose === 'production' ? `${r.quantity} ${r.unit ?? ''} · ${r.capability}` : `${r.type_name}${r.equipment_name ? ` · ${r.equipment_name}` : ''}`;

  const close = () => {
    if (confirm('Close this request? Pending offers will be rejected.')) act(() => api.post(`/bo/requests/${r.request_id}/close`), reload);
  };

  return (
    <details className="card" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        {title} · {when(r.desired_start)} – {when(r.desired_end)} · {r.pending_offers} new of {r.total_offers} offers <span className={`badge ${r.status}`}>{r.status}</span>
      </summary>
      <p className="muted">Budget {money(r.max_budget_per_hour)} / h · posted {when(r.created_at)}</p>
      {r.status === 'open' && <button className="link danger" onClick={close}>Close request</button>}
      {open && <Offers request={r} reload={reload} />}
    </details>
  );
}

export default function Requests() {
  const [requests, load, error] = useLoad('/bo/requests');

  return (
    <section>
      <h1>My requests</h1>
      <Link to="/bo/requests/new">+ New request</Link>
      {error && <p className="error">{error}</p>}
      {requests?.map((r) => <Request key={r.request_id} r={r} reload={load} />)}
      {requests && !requests.length && <p className="muted">You have not posted any requests.</p>}
    </section>
  );
}
