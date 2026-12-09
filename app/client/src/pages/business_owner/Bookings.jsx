import { api } from '../../api.js';
import { Empty, PageHead } from '../../components/Page.jsx';
import RateForm from '../../components/RateForm.jsx';
import { act, money, useLoad, when } from '../../util.js';

export default function Bookings() {
  const [bookings, load, error] = useLoad('/bo/bookings');

  const cancel = (b) => {
    if (confirm(`Cancel your booking of ${b.model}?`)) act(() => api.post(`/bo/bookings/${b.booking_id}/cancel`), load);
  };

  return (
    <section>
      <PageHead title="My bookings" sub="Machines you booked. Cancel before they start, rate them after." />
      {error && <p className="error">{error}</p>}
      {bookings?.length > 0 && (
        <table>
          <thead><tr><th>Machine</th><th>Workshop</th><th>When</th><th>Cost</th><th>Status</th><th /></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.booking_id}>
                <td><strong>{b.model}</strong><br /><small>{b.type_name}</small></td>
                <td>{b.wname}, {b.city}<br /><small>{b.workshop_owner_name} · {b.workshop_owner_phone}</small></td>
                <td>{when(b.start_time)}<br /><small>{b.duration} hours</small></td>
                <td>{money(b.total_price)}<br /><small>payment {b.payment_status}</small></td>
                <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                <td>
                  {['pending', 'accepted'].includes(b.status) && <button className="link danger" onClick={() => cancel(b)}>Cancel</button>}
                  {b.status === 'completed' && !b.reviewed && <RateForm path={`/bo/bookings/${b.booking_id}/review`} label="Rate machine" onDone={load} />}
                  {b.reviewed && <small>Rated ✓</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {bookings && !bookings.length && <Empty>No bookings yet.</Empty>}
    </section>
  );
}
