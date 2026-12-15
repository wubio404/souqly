import { useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { AlertIcon, ClockIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import RateForm from '../../components/RateForm.jsx';
import ReviewBadge, { extractReceivedReview } from '../../components/ReviewBadge.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { useLoad, when } from '../../util.js';

export default function Bookings() {
  useTitle('My bookings');
  const [bookings, load, error] = useLoad('/bo/bookings');
  useRefreshOnFocus(load);

  const [cancelling, setCancelling] = useState(null);
  const [actionError, setActionError] = useState('');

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

      {(error || actionError) && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{actionError || error}</span>
        </div>
      )}

      {!bookings && !error && <div className="skeleton" style={{ height: 180 }} />}

      {bookings?.length > 0 && (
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
              {bookings.map((b) => {
                const review = extractReceivedReview(b, 'bo_booking');
                return (
                  <tr key={b.booking_id}>
                    <td>
                      <strong>{b.model}</strong>
                      <br />
                      <small>{b.type_name}</small>
                      {review && <ReviewBadge review={review} />}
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
                    <td><span className={`badge ${b.status}`}>{b.status}</span></td>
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
                        {b.reviewed && <span className="badge active">Rated</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {bookings && !bookings.length && (
        <Empty icon={<ClockIcon size={22} />} title="No bookings yet" />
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
