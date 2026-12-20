import { useMemo, useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { AlertIcon, ClockIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import RateForm from '../../components/RateForm.jsx';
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
  ['closed', 'Cancelled / Rejected', ['cancelled', 'rejected']],
];

function bookingPriority(b) {
  if (b.status === 'pending') return 1;
  if (b.status === 'accepted') return 2;
  if (b.status === 'completed' && !b.reviewed) return 3;
  if (b.status === 'completed') return 4;
  return 5;
}

function sortBoBookings(list) {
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

export default function Bookings() {
  useTitle('My bookings');
  const [bookings, load, error] = useLoad('/bo/bookings');
  useRefreshOnFocus(load);

  const [tab, setTab] = useState('all');
  const [cancelling, setCancelling] = useState(null);
  const [actionError, setActionError] = useState('');
  const [seenIds, setSeenIds] = useState(() => new Set());

  const markSeen = (reviewId) => {
    setSeenIds((prev) => new Set(prev).add(reviewId));
  };

  const ordered = useMemo(() => (bookings ? sortBoBookings(bookings) : null), [bookings]);

  const inTab = (key) => {
    if (!ordered) return [];
    const allowed = tabs.find((t) => t[0] === key)?.[2];
    return allowed ? ordered.filter((b) => allowed.includes(b.status)) : ordered;
  };

  const shown = inTab(tab);

  const cancelBooking = async () => {
    setActionError('');
    try {
      await api.post(`/bo/bookings/${cancelling.booking_id}/cancel`);
      toast.success('Booking cancelled');
      load();
    } catch (e) {
      const msg = e.message || 'Action failed';
      setActionError(msg);
      toast.error(msg);
    }
  };

  return (
    <section>
      <PageHead title="My bookings" />

      <div className="tabs">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>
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

      {!bookings && !error && <div className="skeleton" style={{ height: 180 }} />}

      {shown.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Machine</th>
                <th>Workshop</th>
                <th>When</th>
                <th>Cost</th>
                <th>Payment</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((b) => {
                const review = extractReceivedReview(b, 'bo_booking');
                return (
                  <tr key={b.booking_id}>
                    <td>
                      <strong>{b.model}</strong>
                      <br />
                      <small>{b.type_name}</small>
                      {review && (
                        <ReviewViewer
                          review={review}
                          authorLabel="From Workshop Owner"
                          onSeen={markSeen}
                        />
                      )}
                    </td>
                    <td>
                      {b.wname}, {b.city}
                      <br />
                      <small>{b.workshop_owner_name}{b.workshop_owner_phone ? ` · ${b.workshop_owner_phone}` : ''}</small>
                    </td>
                    <td className="mono">{when(b.start_time)}<br /><small>{b.duration} hours</small></td>
                    <td><PriceTag value={b.total_price} size="sm" /></td>
                    <td>
                      <span className={`badge ${b.payment_status || 'pending'}`}>
                        {b.payment_status || 'pending'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <span className={`badge ${b.status}`}>{b.status}</span>
                        <ReviewStatusPill
                          review={review}
                          locallyViewed={Boolean(review?.reviewId && seenIds.has(review.reviewId))}
                        />
                      </div>
                    </td>
                    <td className="actions">
                      <div className="row-actions">
                        {['pending', 'accepted'].includes(b.status) && (
                          <button type="button" className="danger-outline small" onClick={() => setCancelling(b)}>
                            Cancel
                          </button>
                        )}
                        {b.status === 'completed' && !b.reviewed && (
                          <RateForm path={`/bo/bookings/${b.booking_id}/review`} label="Rate Machine" onDone={load} />
                        )}
                        {b.reviewed && (
                          <RateForm
                            path={`/bo/bookings/${b.booking_id}/review`}
                            label="Edit your rating"
                            existing={{ rating: b.my_rating, comment: b.my_comment }}
                            onDone={load}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {ordered && !shown.length && (
        <Empty icon={<ClockIcon size={22} />} title={ordered.length ? 'Nothing in this tab' : 'No bookings yet'} />
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel booking"
          message={`Cancel your booking of ${cancelling.model}?`}
          confirmLabel="Cancel booking"
          onConfirm={cancelBooking}
          onClose={() => setCancelling(null)}
        />
      )}
    </section>
  );
}
