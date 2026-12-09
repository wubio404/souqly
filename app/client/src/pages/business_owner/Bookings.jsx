import { api } from '../../api.js';
import RateForm from '../../components/RateForm.jsx';
import { act, money, useLoad, when } from '../../util.js';

export default function Bookings() {
  const [bookings, load, error] = useLoad('/bo/bookings');

  const cancel = (b) => {
    if (confirm(`Cancel your booking of ${b.model}?`)) act(() => api.post(`/bo/bookings/${b.booking_id}/cancel`), load);
  };

  return (
    <section>
      <h1>My bookings</h1>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Machine</th><th>Workshop</th><th>When</th><th>Cost</th><th>Status</th><th /></tr></thead>
        <tbody>
          {bookings?.map((b) => (
            <tr key={b.booking_id}>
              <td>{b.model}<br /><small className="muted">{b.type_name}</small></td>
              <td>{b.wname}, {b.city}<br /><small className="muted">{b.workshop_owner_name} · {b.workshop_owner_phone}</small></td>
              <td>{when(b.start_time)}<br /><small className="muted">{b.duration} hours</small></td>
              <td>{money(b.total_price)}<br /><small className="muted">payment {b.payment_status}</small></td>
              <td><span className={`badge ${b.status}`}>{b.status}</span></td>
              <td>
                {['pending', 'accepted'].includes(b.status) && <button className="link danger" onClick={() => cancel(b)}>Cancel</button>}
                {b.status === 'completed' && !b.reviewed && <RateForm path={`/bo/bookings/${b.booking_id}/review`} label="Rate machine" onDone={load} />}
                {b.reviewed && <small className="muted">Rated</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {bookings && !bookings.length && <p className="muted">No bookings yet.</p>}
    </section>
  );
}
