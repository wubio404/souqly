import { useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, GearIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, iso, local, money, useLoad, when } from '../../util.js';

export default function Requests() {
  useTitle('Open requests');
  const [requests, load, error] = useLoad('/wo/requests');
  const [offers, loadOffers, offersError] = useLoad('/wo/offers');
  const [offering, setOffering] = useState(null);
  const [withdrawing, setWithdrawing] = useState(null);

  const reload = () => {
    load();
    loadOffers();
  };

  const submitOffer = async (v) => {
    await api.post('/wo/offers', {
      request_id: offering.request_id,
      eid: Number(v.eid),
      proposed_start: iso(v.proposed_start),
      proposed_end: iso(v.proposed_end),
      proposed_price_per_hour: Number(v.proposed_price_per_hour),
      message: v.message || undefined,
    });
    toast.success('Offer sent');
    setOffering(null);
    reload();
  };

  return (
    <section>
      <PageHead title="Open requests" sub="Business owners looking for machines you have." />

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
                      <button type="button" className="small" onClick={() => setOffering(r)}>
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
        <Empty icon={<GearIcon size={22} />} title="No open requests match your machines">
          Requests matching your listed machines will appear here.
        </Empty>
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
                  <td className="mono">{money(o.proposed_price_per_hour)} / h</td>
                  <td><span className={`badge ${o.status}`}>{o.status}</span></td>
                  <td className="actions">
                    {o.status === 'pending' && (
                      <button type="button" className="danger-outline small" onClick={() => setWithdrawing(o)}>
                        Withdraw
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {offers && !offers.length && (
        <Empty title="No offers sent yet">
          Offers you send to business owners will appear here.
        </Empty>
      )}

      {offering && (
        <Modal title="Make an offer" onClose={() => setOffering(null)}>
          <Form submitLabel="Send offer" onSubmit={submitOffer}>
            <Field label="Machine" name="eid" options={offering.equipment.map((e) => [e.eid, e.model])} />
            <div className="row">
              <Field label="From" name="proposed_start" type="datetime-local" required defaultValue={local(offering.desired_start)} />
              <Field label="Until" name="proposed_end" type="datetime-local" required defaultValue={local(offering.desired_end)} />
            </div>
            <Field label="Price per hour (EGP)" name="proposed_price_per_hour" type="number" min="0.01" step="0.01" required defaultValue={offering.max_budget_per_hour ?? ''} />
            <Field label="Message" name="message" textarea hint="The time must match free slots you have published." />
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
