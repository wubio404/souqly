import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { AlertIcon, PlusIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import Stars from '../../components/Stars.jsx';
import useTitle from '../../useTitle.js';
import { act, methods, money, useLoad, when } from '../../util.js';

function Offers({ request, reload }) {
  const [offers, load] = useLoad(`/bo/requests/${request.request_id}/offers`);
  const [method, setMethod] = useState('card');
  const [accepting, setAccepting] = useState(null);

  if (!offers) return <div className="skeleton" style={{ height: 80 }} />;
  if (!offers.length) return <p className="muted">No offers yet. Workshops will see your request.</p>;

  const done = () => { load(); reload(); };

  return (
    <div className="detail">
      {request.status === 'open' && (
        <label className="toolbar" style={{ marginBottom: '0.5rem' }}>
          <span>Pay accepted offers with</span>
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            {methods.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </label>
      )}
      <div className="table-wrap" style={{ marginBottom: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Workshop</th>
              <th>Machine</th>
              <th>When</th>
              <th>Price</th>
              <th>Message</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {offers.map((o) => (
              <tr key={o.offer_id}>
                <td>
                  <strong>{o.wname}</strong>, {o.city}
                  <br />
                  <small>{o.workshop_owner_name}</small>
                  <div><Stars rating={o.workshop_owner_rating} /></div>
                </td>
                <td>{o.model}<br /><small>{o.type_name}</small></td>
                <td className="mono">{when(o.proposed_start)}<br /><small>to {when(o.proposed_end)}</small></td>
                <td className="mono">{money(o.proposed_price_per_hour)} / h<br /><small>total {money(o.total_price)}</small></td>
                <td>{o.message || '—'}</td>
                <td><span className={`badge ${o.status}`}>{o.status}</span></td>
                <td className="actions">
                  {o.status === 'pending' && request.status === 'open' && (
                    <>
                      <button type="button" className="small" onClick={() => setAccepting(o)}>Accept</button>
                      <button type="button" className="link danger" onClick={() => act(() => api.post(`/bo/offers/${o.offer_id}/reject`), done, 'Offer rejected')}>Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {accepting && (
        <ConfirmDialog
          title="Accept offer"
          message={`Accept the offer from ${accepting.wname} for ${money(accepting.total_price)}?`}
          confirmLabel="Accept and pay"
          danger={false}
          onConfirm={() => act(() => api.post(`/bo/offers/${accepting.offer_id}/accept`, { method }), done, 'Offer accepted')}
          onClose={() => setAccepting(null)}
        />
      )}
    </div>
  );
}

function Request({ r, reload }) {
  const [open, setOpen] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const title = r.request_purpose === 'production'
    ? `${r.quantity} ${r.unit ?? ''} · ${r.capability}`
    : `${r.type_name}${r.equipment_name ? ` · ${r.equipment_name}` : ''}`;

  return (
    <details className="card" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="grow">
          <strong>{title}</strong><br />
          <small className="muted mono">{when(r.desired_start)} – {when(r.desired_end)} · budget {money(r.max_budget_per_hour)} / h</small>
        </span>
        {r.pending_offers > 0 && <span className="badge pending">{r.pending_offers} new offers</span>}
        <span className={`badge ${r.status}`}>{r.status}</span>
      </summary>
      {open && <Offers request={r} reload={reload} />}
      {r.status === 'open' && (
        <div style={{ marginTop: '0.85rem' }}>
          <button type="button" className="secondary small" onClick={() => setConfirmClose(true)}>
            Close request
          </button>
        </div>
      )}
      {confirmClose && (
        <ConfirmDialog
          title="Close request"
          message="Close this request? Pending offers will be rejected."
          confirmLabel="Close request"
          onConfirm={() => act(() => api.post(`/bo/requests/${r.request_id}/close`), reload, 'Request closed')}
          onClose={() => setConfirmClose(false)}
        />
      )}
    </details>
  );
}

export default function Requests() {
  useTitle('My requests');
  const [requests, load, error] = useLoad('/bo/requests');

  return (
    <section>
      <PageHead title="My requests" sub="Open a request to compare offers from workshops.">
        <Link to="/bo/requests/new" className="button">
          <PlusIcon size={16} /> New request
        </Link>
      </PageHead>
      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}
      {requests?.map((r) => <Request key={r.request_id} r={r} reload={load} />)}
      {requests && !requests.length && (
        <Empty title="No requests yet" action={<Link to="/bo/requests/new" className="button">New request</Link>}>
          Post a production or machine request to invite workshop offers.
        </Empty>
      )}
    </section>
  );
}
