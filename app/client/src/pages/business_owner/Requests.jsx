import { useEffect, useRef, useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { AlertIcon, CloseIcon, PlusIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PaymentMethodRadio from '../../components/PaymentMethodRadio.jsx';
import PaymentModal from '../../components/PaymentModal.jsx';
import Stars from '../../components/Stars.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import useTitle from '../../useTitle.js';
import { act, methods, money, useLoad, when } from '../../util.js';
import NewRequest from './NewRequest.jsx';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function NewRequestModal({ onClose, onSuccess }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    const box = boxRef.current;
    if (box) {
      const first = box.querySelector(FOCUSABLE);
      (first || box).focus();
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && box) {
        const list = [...box.querySelectorAll(FOCUSABLE)];
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (prev && typeof prev.focus === 'function') prev.focus();
    };
  }, [onClose]);

  return (
    <div
      className="req-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="New Request"
      onClick={onClose}
    >
      <div
        ref={boxRef}
        className="req-modal-box"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="req-modal-head">
          <h2>New Request</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="req-modal-body">
          <NewRequest isModal onSuccess={onSuccess} />
        </div>
      </div>
    </div>
  );
}

function Offers({ request, reload }) {
  const [offers, load] = useLoad(`/bo/requests/${request.request_id}/offers`);
  useRefreshOnFocus(load);
  const [method, setMethod] = useState(methods[0][0]);
  const [accepting, setAccepting] = useState(null);

  if (!offers) return <div className="skeleton" style={{ height: 80 }} />;
  if (!offers.length) return <p className="muted">No offers yet.</p>;

  const done = () => { load(); reload(); };

  return (
    <div className="detail">
      {request.status === 'open' && (
        <div className="field" style={{ maxWidth: 520, marginBottom: '0.5rem' }}>
          <span className="field-label">Pay accepted offers with</span>
          <PaymentMethodRadio
            value={method}
            onChange={setMethod}
            name={`offer_payment_method_${request.request_id}`}
          />
        </div>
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
                    <div className="row-actions">
                      <button type="button" className="small" onClick={() => setAccepting(o)}>Accept</button>
                      <button type="button" className="link danger" onClick={() => act(() => api.post(`/bo/offers/${o.offer_id}/reject`), done, 'Offer rejected')}>Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {accepting && method === 'cash' && (
        <ConfirmDialog
          title="Accept offer"
          message={`Accept the offer from ${accepting.wname} for ${money(accepting.total_price)}?`}
          confirmLabel="Accept and pay"
          danger={false}
          onConfirm={() => act(() => api.post(`/bo/offers/${accepting.offer_id}/accept`, { method }), done, 'Offer accepted')}
          onClose={() => setAccepting(null)}
        />
      )}

      {accepting && method !== 'cash' && (
        <PaymentModal
          method={method}
          amount={accepting.total_price}
          summary={`${accepting.model} · ${accepting.wname}`}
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
  useRefreshOnFocus(load);
  const [showNew, setShowNew] = useState(false);

  return (
    <section>
      <PageHead title="My requests">
        <button type="button" className="button secondary" onClick={() => setShowNew(true)}>
          <PlusIcon size={16} /> New Request
        </button>
      </PageHead>

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {requests?.map((r) => <Request key={r.request_id} r={r} reload={load} />)}

      {requests && !requests.length && (
        <Empty
          title="No requests yet"
          action={
            <button type="button" className="secondary" onClick={() => setShowNew(true)}>
              <PlusIcon size={16} /> New Request
            </button>
          }
        />
      )}

      {showNew && (
        <NewRequestModal
          onClose={() => setShowNew(false)}
          onSuccess={() => {
            setShowNew(false);
            load();
          }}
        />
      )}
    </section>
  );
}
