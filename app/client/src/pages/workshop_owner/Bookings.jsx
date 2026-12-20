import { useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ClockIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import RateForm from '../../components/RateForm.jsx';
import TrustScore from '../../components/TrustScore.jsx';
import { ReviewStatusPill, ReviewViewer, extractReceivedReview } from '../../components/ReviewBadge.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { useLoad, when } from '../../util.js';

const tabs = [
  ['all', 'All', null],
  ['pending', 'Pending', ['pending']],
  ['accepted', 'Accepted', ['accepted']],
  ['completed', 'Completed', ['completed']],
  ['closed', 'Rejected / Cancelled', ['rejected', 'cancelled']],
];

function bookingPriority(b) {
  if (b.status === 'pending') return 1;
  if (b.status === 'accepted') return 2;
  if (b.status === 'completed' && !b.reviewed) return 3;
  if (b.status === 'completed') return 4;
  return 5;
}

function sortWoBookings(list) {
  return [...list].sort((a, b) => {
    const pa = bookingPriority(a);
    const pb = bookingPriority(b);
    if (pa !== pb) return pa - pb;
    if (pa <= 2) {
      return new Date(a.start_time) - new Date(b.start_time) || b.booking_id - a.booking_id;
    }
    return new Date(b.start_time) - new Date(a.start_time) || b.booking_id - a.booking_id;
  });
}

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
  useRefreshOnFocus(load);

  const [tab, setTab] = useState(null);
  const [completing, setCompleting] = useState(null);
  const [complaining, setComplaining] = useState(null);
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [seenIds, setSeenIds] = useState(() => new Set());

  const markSeen = (reviewId) => {
    setSeenIds((prev) => new Set(prev).add(reviewId));
  };

  const ordered = bookings ? sortWoBookings(bookings) : null;
  const inTab = (key) => {
    if (!ordered) return [];
    const statuses = tabs.find((t) => t[0] === key)?.[2];
    return statuses ? ordered.filter((b) => statuses.includes(b.status)) : ordered;
  };
  const activeTab = tab ?? (inTab('pending').length > 0 ? 'pending' : 'all');
  const shown = inTab(activeTab);

  const respond = async (b, decision) => {
    setActionError('');
    setBusyId(b.booking_id);
    try {
      await api.post(`/wo/bookings/${b.booking_id}/respond`, { decision });
      toast.success(decision === 'accepted' ? 'Booking accepted' : 'Booking rejected');
      load();
    } catch (e) {
      const msg = e.message || 'Action failed';
      setActionError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  const completeBooking = async () => {
    setActionError('');
    try {
      await api.post(`/wo/bookings/${completing.booking_id}/complete`);
      toast.success('Booking marked completed');
      load();
    } catch (e) {
      const msg = e.message || 'Action failed';
      setActionError(msg);
      toast.error(msg);
    }
  };

  const submitComplaint = async (v) => {
    setActionError('');
    await api.post(`/wo/bookings/${complaining.booking_id}/complaint`, {
      type: v.type,
      description: v.description.trim(),
    });
    toast.success('Complaint filed');
    setComplaining(null);
    load();
  };

  return (
    <section>
      <PageHead title="Bookings" />

      <div className="tabs">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={activeTab === key ? 'on' : ''} onClick={() => setTab(key)}>
            {label} ({inTab(key).length})
          </button>
        ))}
      </div>

      {(error || actionError) && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{actionError || error}</span>
        </div>
      )}

      {!bookings && !error && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="skeleton" style={{ height: 130 }} />
          <div className="skeleton" style={{ height: 130 }} />
        </div>
      )}

      {shown.map((b) => {
        const review = extractReceivedReview(b, 'wo_booking');
        return (
          <article key={b.booking_id} className="order-card">
            <div className="order-card-head">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                  <strong>{b.model}</strong>
                  {b.from_offer && <span className="pill-neutral">From your offer</span>}
                </div>
                <div className="muted caption">{b.wname}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                <PriceTag value={b.total_price} />
                <span className={`badge ${b.status}`}>{b.status}</span>
                <ReviewStatusPill
                  review={review}
                  locallyViewed={Boolean(review?.reviewId && seenIds.has(review.reviewId))}
                />
              </div>
            </div>

            <div className="order-card-body">
              <div style={{ display: 'grid', gap: '0.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                  <strong>{b.business_owner_name}</strong>
                  <TrustScore score={b.trust_score} />
                </div>
                <div className="muted caption mono">
                  {b.business_owner_phone || 'No phone number'}
                  {activeTab === 'accepted' && b.business_owner_email ? ` · ${b.business_owner_email}` : ''}
                </div>
                <div className="muted caption mono">
                  {when(b.start_time)} · {b.duration} hours
                </div>
              </div>

              {review && (
                <ReviewViewer
                  review={review}
                  authorLabel="From Business Owner"
                  onSeen={markSeen}
                />
              )}

              {b.complained && b.complaint_type && (
                <div className="review-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>Complaint: {b.complaint_type.replaceAll('_', ' ')}</strong>
                    <span className={`badge ${b.complaint_status || 'open'}`}>{b.complaint_status || 'open'}</span>
                  </div>
                  {b.complaint_description && (
                    <p className="caption" style={{ margin: '0.35rem 0 0' }}>{b.complaint_description}</p>
                  )}
                  {(b.complaint_action_taken || b.complaint_resolution_note) && (
                    <p className="muted caption" style={{ margin: '0.35rem 0 0' }}>
                      {b.complaint_action_taken && <><strong>Action:</strong> {b.complaint_action_taken}. </>}
                      {b.complaint_resolution_note && <><strong>Note:</strong> {b.complaint_resolution_note}</>}
                    </p>
                  )}
                </div>
              )}

              {(b.status === 'pending' || b.status === 'accepted' || b.status === 'completed') && (
                <div className="order-card-foot">
                  <span className="muted caption">
                    {b.complained ? 'Complaint filed' : b.reviewed ? 'Rated' : 'Booking actions'}
                  </span>
                  <div className="actions">
                    {b.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          className="danger-outline small"
                          disabled={busyId === b.booking_id}
                          onClick={() => respond(b, 'rejected')}
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          className="small"
                          disabled={busyId === b.booking_id}
                          onClick={() => respond(b, 'accepted')}
                        >
                          Accept
                        </button>
                      </>
                    )}
                    {b.status === 'accepted' && (
                      <button type="button" className="small" onClick={() => setCompleting(b)}>
                        Mark Completed
                      </button>
                    )}
                    {b.status === 'completed' && !b.reviewed && (
                      <RateForm path={`/wo/bookings/${b.booking_id}/review`} label="Rate Business Owner" onDone={load} />
                    )}
                    {b.status === 'completed' && !b.complained && (
                      <button type="button" className="secondary small" onClick={() => setComplaining(b)}>
                        File Complaint
                      </button>
                    )}
                    {b.status === 'completed' && b.reviewed && (
                      <RateForm
                        path={`/wo/bookings/${b.booking_id}/review`}
                        label="Edit your rating"
                        existing={{ rating: b.my_rating, comment: b.my_comment }}
                        onDone={load}
                      />
                    )}
                    {b.complained && <span className="badge pending">Complaint filed</span>}
                  </div>
                </div>
              )}
            </div>
          </article>
        );
      })}

      {bookings && !shown.length && (
        <Empty icon={<ClockIcon size={22} />} title="Nothing here" />
      )}

      {completing && (
        <ConfirmDialog
          title="Complete booking"
          message={`Mark the booking of ${completing.model} by ${completing.business_owner_name} as completed?`}
          confirmLabel="Mark Completed"
          danger={false}
          onConfirm={completeBooking}
          onClose={() => setCompleting(null)}
        />
      )}

      {complaining && (
        <Modal title={`File Complaint — ${complaining.model}`} onClose={() => setComplaining(null)}>
          <Form submitLabel="Send complaint" onSubmit={submitComplaint}>
            <Field label="Problem" name="type" required options={problems} />
            <Field label="What happened?" name="description" textarea required />
          </Form>
        </Modal>
      )}
    </section>
  );
}
