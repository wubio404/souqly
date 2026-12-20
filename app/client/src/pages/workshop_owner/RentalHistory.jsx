import { useMemo, useState } from 'react';
import EntityImage from '../../components/EntityImage.jsx';
import { AlertIcon, ChevronIcon, ClockIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import TrustScore from '../../components/TrustScore.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import useTitle from '../../useTitle.js';
import { useLoad, when } from '../../util.js';

function History({ bookings }) {
  if (!bookings.length) return <p className="muted caption" style={{ margin: 0 }}>This machine has not been booked yet.</p>;
  return (
    <div className="table-wrap" style={{ marginBottom: 0 }}>
      <table>
        <thead>
          <tr>
            <th>Business owner</th>
            <th>When</th>
            <th>Price</th>
            <th>Booking</th>
            <th>Payment</th>
            <th>Feedback</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.booking_id}>
              <td>
                <strong>{b.business_owner_name}</strong>
                <br />
                <small className="muted mono">{b.business_owner_phone || 'No phone number'}</small>
                <br />
                <TrustScore score={b.trust_score} />
              </td>
              <td className="mono">
                {when(b.start_time)}
                <br />
                <small>{b.duration} hours</small>
              </td>
              <td><PriceTag value={b.total_price} size="sm" /></td>
              <td><span className={`badge ${b.status}`}>{b.status}</span></td>
              <td>{b.payment_status ? <span className={`badge ${b.payment_status}`}>{b.payment_status}</span> : <span className="muted">—</span>}</td>
              <td>
                <div className="pill-group">
                  {b.rated_by_owner && <span className="pill-neutral">Rated by owner</span>}
                  {b.reviewed && <span className="pill-neutral">You rated</span>}
                  {b.complained && <span className="pill-neutral">Complaint · {b.complaint_status}</span>}
                  {!b.rated_by_owner && !b.reviewed && !b.complained && <span className="muted">—</span>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RentalHistory() {
  useTitle('Rental history');
  const [machines, load, error] = useLoad('/wo/rental-history');
  useRefreshOnFocus(load);
  const [workshop, setWorkshop] = useState('');
  const [openEid, setOpenEid] = useState(null);

  const workshops = useMemo(() => [...new Set(machines?.map((m) => m.wname))], [machines]);
  const shown = machines?.filter((m) => !workshop || m.wname === workshop);

  return (
    <section>
      <PageHead title="Rental history" sub="Every booking of each of your machines." />

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!machines && !error && <div className="skeleton" style={{ height: 160 }} />}

      {workshops.length > 1 && (
        <div className="toolbar">
          <select value={workshop} onChange={(e) => setWorkshop(e.target.value)} aria-label="Filter by workshop">
            <option value="">All workshops</option>
            {workshops.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
        </div>
      )}

      <div className="history-list">
        {shown?.map((m) => {
          const open = openEid === m.eid;
          const done = m.bookings.filter((b) => b.status === 'completed').length;
          return (
            <article key={m.eid} className="order-card">
              <button
                type="button"
                className="history-head"
                aria-expanded={open}
                onClick={() => setOpenEid(open ? null : m.eid)}
              >
                <EntityImage src={m.image_url} alt={m.model} fallbackName={m.model} variant="thumbnail" aspectClass="aspect-square" />
                <span className="history-title">
                  <strong>{m.model}</strong>
                  <span className="muted caption">{m.type_name} · {m.wname}</span>
                </span>
                <span className="stat-pills-row">
                  <span className="stat-pill"><strong>{m.bookings.length}</strong> {m.bookings.length === 1 ? 'booking' : 'bookings'}</span>
                  <span className="stat-pill"><strong>{done}</strong> completed</span>
                  {m.status !== 'listed' && <span className="pill-neutral">unlisted</span>}
                </span>
                <ChevronIcon size={16} direction={open ? 'up' : 'down'} />
              </button>
              {open && (
                <div className="order-card-body">
                  <History bookings={m.bookings} />
                </div>
              )}
            </article>
          );
        })}
      </div>

      {machines && !machines.length && (
        <Empty icon={<ClockIcon size={22} />} title="No machines yet" />
      )}
    </section>
  );
}
