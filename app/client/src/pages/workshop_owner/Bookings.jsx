import { useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ClockIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import RateForm from '../../components/RateForm.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, useLoad, when } from '../../util.js';

const tabs = [
  ['pending', 'New requests', ['pending']],
  ['accepted', 'Active', ['accepted']],
  ['history', 'History', ['completed', 'cancelled', 'rejected']],
];

const problems = [
  ['damage', 'Damaged machine'],
  ['late_return', 'Late return'],
  ['no_show', 'Did not show up'],
  ['misuse', 'Misuse'],
  ['other', 'Other'],
];

export default function Bookings() {
  useTitle('Bookings');
  const [bookings, load, error] = useLoad('/wo/bookings');
  const [tab, setTab] = useState('pending');
  const [completing, setCompleting] = useState(null);
  const [complaining, setComplaining] = useState(null);

  const inTab = (key) => bookings?.filter((b) => tabs.find((t) => t[0] === key)[2].includes(b.status)) ?? [];
  const shown = inTab(tab);

  const respond = (b, decision) =>
    act(
      () => api.post(`/wo/bookings/${b.booking_id}/respond`, { decision }),
      load,
      decision === 'accepted' ? 'Booking accepted' : 'Booking rejected',
    );

  const submitComplaint = async (v) => {
    await api.post(`/wo/bookings/${complaining.booking_id}/complaint`, v);
    toast.success('Complaint filed');
    setComplaining(null);
    load();
  };

  return (
    <section>
      <PageHead title="Bookings" sub="Accept new bookings, finish active ones, and rate business owners." />

      <div className="tabs">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>
            {label} ({inTab(key).length})
          </button>
        ))}
      </div>

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!bookings && !error && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="skeleton" style={{ height: 130 }} />
          <div className="skeleton" style={{ height: 130 }} />
        </div>
      )}

      {shown.map((b) => (
        <article key={b.booking_id} className="order-card">
          <div className="order-card-head">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                <strong>{b.model}</strong>
                {b.from_offer && <span className="pill-neutral">From your offer</span>}
              </div>
              <div className="muted caption">{b.wname}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
              <PriceTag value={b.total_price} />
              <span className={`badge ${b.status}`}>{b.status}</span>
            </div>
          </div>

          <div className="order-card-body">
            <div style={{ display: 'grid', gap: '0.35rem' }}>
              <div>
                <strong>{b.business_owner_name}</strong>{' '}
                <span className="pill-subtle">Trust score {b.trust_score}/100</span>
              </div>
              {tab === 'accepted' && (
                <div className="muted caption mono">
                  {b.business_owner_phone} · {b.business_owner_email}
                </div>
              )}
              <div className="muted caption mono">
                {when(b.start_time)} · {b.duration} hours
              </div>
            </div>

            {(b.status === 'pending' || b.status === 'accepted' || b.status === 'completed') && (
              <div className="order-card-foot">
                <span className="muted caption">
                  {b.complained ? 'Complaint filed' : b.reviewed ? 'Rated' : 'Booking actions'}
                </span>
                <div className="actions">
                  {b.status === 'pending' && (
                    <>
                      <button type="button" className="danger-outline small" onClick={() => respond(b, 'rejected')}>
                        Reject
                      </button>
                      <button type="button" className="small" onClick={() => respond(b, 'accepted')}>
                        Accept
                      </button>
                    </>
                  )}
                  {b.status === 'accepted' && (
                    <button type="button" className="small" onClick={() => setCompleting(b)}>
                      Mark completed
                    </button>
                  )}
                  {b.status === 'completed' && !b.reviewed && (
                    <RateForm path={`/wo/bookings/${b.booking_id}/review`} label="Rate business owner" onDone={load} />
                  )}
                  {b.status === 'completed' && !b.complained && (
                    <button type="button" className="secondary small" onClick={() => setComplaining(b)}>
                      File a complaint
                    </button>
                  )}
                  {b.status === 'completed' && b.reviewed && <span className="badge active">Rated</span>}
                  {b.complained && <span className="badge pending">Complaint filed</span>}
                </div>
              </div>
            )}
          </div>
        </article>
      ))}

      {bookings && !shown.length && (
        <Empty icon={<ClockIcon size={22} />} title="Nothing here">
          Bookings matching this tab will appear here.
        </Empty>
      )}

      {completing && (
        <ConfirmDialog
          title="Complete booking"
          message={`Mark the booking of ${completing.model} by ${completing.business_owner_name} as completed?`}
          confirmLabel="Mark completed"
          danger={false}
          onConfirm={() => act(() => api.post(`/wo/bookings/${completing.booking_id}/complete`), load, 'Booking marked completed')}
          onClose={() => setCompleting(null)}
        />
      )}

      {complaining && (
        <Modal title={`File a complaint — ${complaining.model}`} onClose={() => setComplaining(null)}>
          <Form submitLabel="Send complaint" onSubmit={submitComplaint}>
            <Field label="Problem" name="type" options={problems} />
            <Field label="What happened?" name="description" textarea required />
          </Form>
        </Modal>
      )}
    </section>
  );
}
