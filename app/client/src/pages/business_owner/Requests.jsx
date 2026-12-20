import { useEffect, useRef, useState } from 'react';
import { api } from '../../api.js';
import CapabilitySelector from '../../components/CapabilitySelector.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, CloseIcon, EditIcon, PlusIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead, lockBodyScroll } from '../../components/Page.jsx';
import PaymentMethodRadio from '../../components/PaymentMethodRadio.jsx';
import PaymentModal from '../../components/PaymentModal.jsx';
import Stars from '../../components/Stars.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import useTitle from '../../useTitle.js';
import { toast } from '../../toast.js';
import { act, iso, local, methods, money, num, useLoad, when } from '../../util.js';
import NewRequest from './NewRequest.jsx';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function NewRequestModal({ onClose, onSuccess }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const unlock = lockBodyScroll();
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
      unlock();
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

function EditRequest({ r, onClose, onSaved }) {
  const production = r.request_purpose === 'production';
  const [types] = useLoad(production ? null : '/catalog/equipment-types');
  const [caps] = useLoad(production ? '/catalog/capabilities' : null);
  const [capId, setCapId] = useState(r.capability_id ? String(r.capability_id) : '');

  const save = async (v) => {
    const text = (k) => v[k]?.trim() || undefined;
    const budget = num(v.max_budget_per_hour);
    await api.put(`/bo/requests/${r.request_id}`, {
      request_purpose: r.request_purpose,
      ...(production
        ? { capability_id: Number(v.capability_id), quantity: Number(v.quantity) }
        : { type_id: Number(v.type_id), ...(num(v.quantity) != null ? { quantity: num(v.quantity) } : {}) }),
      ...(text('equipment_name') ? { equipment_name: text('equipment_name') } : {}),
      ...(text('unit') ? { unit: text('unit') } : {}),
      ...(text('description') ? { description: text('description') } : {}),
      ...(budget != null ? { max_budget_per_hour: budget } : {}),
      desired_start: iso(v.desired_start),
      desired_end: iso(v.desired_end),
    });
    toast.success('Request updated');
    onSaved();
  };

  return (
    <Modal title="Edit request" onClose={onClose}>
      <Form submitLabel="Save changes" onSubmit={save}>
        {production ? (
          <>
            <CapabilitySelector
              capabilities={caps}
              capabilityId={capId}
              onChange={setCapId}
              fallbackLabel={r.capability}
              required
            />
            <div className="row">
              <Field label="Quantity to produce" name="quantity" type="number" min="1" step="1" required defaultValue={r.quantity} />
              <Field label="Unit" name="unit" required maxLength={20} defaultValue={r.unit ?? ''} />
            </div>
          </>
        ) : (
          <>
            <Field label="Machine type" name="type_id" required defaultValue={r.type_id}
              options={types?.map((t) => [t.type_id, t.type_name]) ?? [[r.type_id, r.type_name]]} key={types ? 't' : 't0'} />
            <Field label="Machine name or model (optional)" name="equipment_name" maxLength={100} defaultValue={r.equipment_name ?? ''} />
            <div className="row">
              <Field label="Quantity (optional)" name="quantity" type="number" min="1" step="1" defaultValue={r.quantity ?? ''} />
              <Field label="Unit (optional)" name="unit" maxLength={20} defaultValue={r.unit ?? ''} />
            </div>
          </>
        )}
        <div className="row">
          <Field label="From" name="desired_start" type="datetime-local" required defaultValue={local(r.desired_start)} />
          <Field label="Until" name="desired_end" type="datetime-local" required defaultValue={local(r.desired_end)} />
        </div>
        <Field label="Max budget per hour (EGP, optional)" name="max_budget_per_hour" type="number" min="0.01" step="0.01" defaultValue={r.max_budget_per_hour ?? ''} />
        <Field label="Description (optional)" name="description" textarea defaultValue={r.description ?? ''} />
      </Form>
    </Modal>
  );
}

function Request({ r, reload }) {
  const [editing, setEditing] = useState(false);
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
          <div className="row-actions">
            {Number(r.total_offers) === 0 ? (
              <button type="button" className="secondary small" onClick={() => setEditing(true)}>
                <EditIcon size={14} /> Edit request
              </button>
            ) : (
              <span className="muted caption">Offers submitted — editing locked</span>
            )}
            <button type="button" className="secondary small" onClick={() => setConfirmClose(true)}>
              Close request
            </button>
          </div>
        </div>
      )}
      {editing && <EditRequest r={r} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); reload(); }} />}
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
