import { useState } from 'react';
import { api } from '../../api.js';
import { Empty, PageHead } from '../../components/Page.jsx';
import { act, day, money, useLoad } from '../../util.js';

const statuses = [['', 'All'], ['paid', 'Paid'], ['pending', 'Pending'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']];

export default function Orders() {
  const [status, setStatus] = useState('');
  const [orders, load, error] = useLoad(`/bo/orders?status=${status}`);

  const move = (o, next) => act(() => api.patch(`/bo/orders/${o.order_id}/status`, { status: next }), load);

  return (
    <section>
      <PageHead title="Customer orders" sub="Orders that include your products. Ship them, then mark them delivered." />
      <div className="tabs">
        {statuses.map(([v, t]) => <button key={v} className={status === v ? 'on' : ''} onClick={() => setStatus(v)}>{t}</button>)}
      </div>
      {error && <p className="error">{error}</p>}
      {orders?.length > 0 && (
        <table>
          <thead><tr><th>Date</th><th>Customer</th><th>Deliver to</th><th>Items</th><th>Your total</th><th>Status</th><th /></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.order_id}>
                <td>{day(o.order_date)}</td>
                <td><strong>{o.buyer_name}</strong><br /><small>{o.buyer_phone}</small></td>
                <td>{o.street}<br /><small>{o.city}, {o.governorate}</small></td>
                <td>{o.items}</td>
                <td>{money(o.my_total)}</td>
                <td><span className={`badge ${o.status}`}>{o.status}</span></td>
                <td className="actions">
                  {['pending', 'paid'].includes(o.status) && <button className="small" onClick={() => move(o, 'shipped')}>Mark shipped</button>}
                  {o.status === 'shipped' && <button className="small" onClick={() => move(o, 'delivered')}>Mark delivered</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {orders && !orders.length && <Empty>No orders here.</Empty>}
    </section>
  );
}
