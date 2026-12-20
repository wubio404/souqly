import { useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, GearIcon } from '../../components/Icons.jsx';
import OfferSlotPicker from '../../components/OfferSlotPicker.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, money, useLoad, when } from '../../util.js';

export default function Requests() {
  useTitle('Open requests');
  const [requests, load, error] = useLoad('/wo/requests');
  const [offers, loadOffers, offersError] = useLoad('/wo/offers');
  const [offering, setOffering] = useState(null);
  const [offerEid, setOfferEid] = useState('');
  const [offerRange, setOfferRange] = useState(null);
  const [offerRate, setOfferRate] = useState('');
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [withdrawing, setWithdrawing] = useState(null);
  const [editingOffer, setEditingOffer] = useState(null);
  const [editRange, setEditRange] = useState(null);
  const [editRate, setEditRate] = useState('');
  const [editSlotsLoading, setEditSlotsLoading] = useState(false);

  const reload = () => {
    load();
    loadOffers();
  };
  useRefreshOnFocus(reload);

  const openMakeOffer = (r) => {
    const first = r.equipment?.[0];
    setOffering(r);
    setOfferEid(first ? String(first.eid) : '');
    setOfferRange(null);
    setOfferRate(r.max_budget_per_hour ?? first?.renting_price_per_hour ?? '');
  };

  const openEditOffer = (o) => {
    setEditingOffer(o);
    setEditRange(null);
    setEditRate(o.proposed_price_per_hour ?? '');
  };

  const submitOffer = async (v) => {
    if (!offerRange?.start || !offerRange?.end) {
      throw new Error('Select a contiguous free slot range for your offer.');
    }
    const msg = v.message?.trim();
    await api.post('/wo/offers', {
      request_id: offering.request_id,
      eid: Number(offerEid),
      proposed_start: offerRange.start,
      proposed_end: offerRange.end,
      proposed_price_per_hour: Number(offerRate),
      ...(msg ? { message: msg } : {}),
    });
    toast.success('Offer sent');
    setOffering(null);
    reload();
  };

  const saveOffer = async (v) => {
    if (!editRange?.start || !editRange?.end) {
      throw new Error('Select a contiguous free slot range for your offer.');
    }
    const msg = v.message?.trim();
    await api.put(`/wo/offers/${editingOffer.offer_id}`, {
      proposed_start: editRange.start,
      proposed_end: editRange.end,
      proposed_price_per_hour: Number(editRate),
      ...(msg ? { message: msg } : {}),
    });
    toast.success('Offer updated');
    setEditingOffer(null);
    reload();
  };

  return (
    <section>
      <PageHead title="Open requests" />

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!requests && !error && (
        <div className="grid">
          <div className="skeleton" style={{ height: 190 }} />
          <div className="skeleton" style={{ height: 190 }} />
        </div>
      )}

      {requests?.length > 0 && (
        <div className="grid wide">
          {requests.map((r) => {
            const title = r.request_purpose === 'production'
              ? `${r.quantity} ${r.unit ?? ''} · ${r.capability}`
              : `${r.type_name}${r.equipment_name ? ` · ${r.equipment_name}` : ''}`;
            return (
              <article key={r.request_id} className="owner-card workshop" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.25rem' }}>{title}</h3>
                    <div className="muted caption">
                      {r.business_owner_name} · <span className="pill-subtle">Trust score {r.trust_score}/100</span>
                    </div>
                  </div>
                  <PriceTag value={r.max_budget_per_hour} unit="/ hr" size="sm" />
                </div>

                <div className="muted caption mono">
                  {when(r.desired_start)} – {when(r.desired_end)}
                </div>

                {r.description && <p className="caption" style={{ margin: 0 }}>{r.description}</p>}

                <div style={{ marginTop: 'auto', paddingTop: '0.65rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  {r.my_offer_status ? (
                    <span className="muted caption">
                      Your offer: <span className={`badge ${r.my_offer_status}`}>{r.my_offer_status}</span>
                    </span>
                  ) : (
                    <>
                      <span className="muted caption">Budget cap</span>
                      <button type="button" className="small" onClick={() => openMakeOffer(r)}>
                        Make an offer
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {requests && !requests.length && (
        <Empty icon={<GearIcon size={22} />} title="No open requests match your machines" />
      )}

      <h2>My offers</h2>

      {offersError && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{offersError}</span>
        </div>
      )}

      {offers?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Business owner</th>
                <th>Machine</th>
                <th>When</th>
                <th>Price</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {offers.map((o) => (
                <tr key={o.offer_id}>
                  <td><strong>{o.request_title}</strong></td>
                  <td>{o.business_owner_name}</td>
                  <td>{o.model}</td>
                  <td className="mono">{when(o.proposed_start)}<br /><small>to {when(o.proposed_end)}</small></td>
                  <td className="mono"><PriceTag value={o.proposed_price_per_hour} unit="/ hr" size="sm" /></td>
                  <td><span className={`badge ${o.status}`}>{o.status}</span></td>
                  <td className="actions">
                    {o.status === 'pending' && (
                      <div className="row-actions">
                        <button type="button" className="secondary small" onClick={() => openEditOffer(o)}>
                          Edit
                        </button>
                        <button type="button" className="danger-outline small" onClick={() => setWithdrawing(o)}>
                          Withdraw
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {offers && !offers.length && (
        <Empty title="No offers sent yet" />
      )}

      {offering && (
        <Modal title="Make an offer" onClose={() => setOffering(null)}>
          <Form
            submitLabel="Send offer"
            submitDisabled={!offering.equipment?.length || slotsLoading || !offerRange}
            onSubmit={submitOffer}
          >
            {!offering.equipment?.length && (
              <p className="field-error" style={{ margin: 0 }}>
                You have no listed, working machines matching this request.
              </p>
            )}
            <Field
              label="Machine"
              name="eid"
              required
              value={offerEid}
              onChange={(ev) => {
                setOfferEid(ev.target.value);
                setOfferRange(null);
              }}
              options={
                offering.equipment?.length
                  ? offering.equipment.map((e) => [e.eid, e.model])
                  : [['', 'No eligible machines available']]
              }
            />
            {offerEid && (
              <OfferSlotPicker
                eid={offerEid}
                desiredStart={offering.desired_start}
                desiredEnd={offering.desired_end}
                hourlyPrice={offerRate}
                onChange={setOfferRange}
                onLoadingChange={setSlotsLoading}
              />
            )}
            <Field
              label="Price per hour (EGP)"
              name="proposed_price_per_hour"
              type="number"
              min="0.01"
              max={offering.max_budget_per_hour ?? undefined}
              step="0.01"
              required
              value={offerRate}
              onChange={(ev) => setOfferRate(ev.target.value)}
            />
            <Field label="Message (optional)" name="message" textarea />
          </Form>
        </Modal>
      )}

      {editingOffer && (
        <Modal title={`Edit offer · ${editingOffer.model}`} onClose={() => setEditingOffer(null)}>
          <Form
            submitLabel="Save changes"
            submitDisabled={editSlotsLoading || !editRange}
            onSubmit={saveOffer}
          >
            <OfferSlotPicker
              eid={editingOffer.eid}
              desiredStart={editingOffer.desired_start}
              desiredEnd={editingOffer.desired_end}
              initialStart={editingOffer.proposed_start}
              initialEnd={editingOffer.proposed_end}
              hourlyPrice={editRate}
              onChange={setEditRange}
              onLoadingChange={setEditSlotsLoading}
            />
            <Field
              label="Price per hour (EGP)"
              name="proposed_price_per_hour"
              type="number"
              min="0.01"
              max={editingOffer.max_budget_per_hour ?? undefined}
              step="0.01"
              required
              value={editRate}
              onChange={(ev) => setEditRate(ev.target.value)}
            />
            <Field label="Message (optional)" name="message" textarea defaultValue={editingOffer.message ?? ''} />
          </Form>
        </Modal>
      )}

      {withdrawing && (
        <ConfirmDialog
          title="Withdraw offer"
          message={`Withdraw your offer for “${withdrawing.request_title}”?`}
          confirmLabel="Withdraw offer"
          onConfirm={() => act(() => api.post(`/wo/offers/${withdrawing.offer_id}/withdraw`), reload, 'Offer withdrawn')}
          onClose={() => setWithdrawing(null)}
        />
      )}
    </section>
  );
}
