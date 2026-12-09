import { useState } from 'react';
import { api } from '../../api.js';
import { act, day, money, useLoad } from '../../util.js';

const statuses = [['', 'All orders'], ['paid', 'Paid'], ['pending', 'Pending'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']];

export default function Orders() {
  const [status, setStatus] = useState('');
  const [orders, load, error] = useLoad(`/bo/orders?status=${status}`);

  const move = (o, next) => act(() => api.patch(`/bo/orders/${o.order_id}/status`, { status: next }), load);

  return (
    <section>
      <h1>Customer orders</h1>
      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {statuses.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Date</th><th>Customer</th><th>Deliver to</th><th>Items</th><th>Your total</th><th>Status</th><th /></tr></thead>
        <tbody>
          {orders?.map((o) => (
            <tr key={o.order_id}>
              <td>{day(o.order_date)}</td>
              <td>{o.buyer_name}<br /><small className="muted">{o.buyer_phone}</small></td>
              <td>{o.street}, {o.city}, {o.governorate}</td>
              <td>{o.items}</td>
              <td>{money(o.my_total)}</td>
              <td><span className={`badge ${o.status}`}>{o.status}</span></td>
              <td className="actions">
                {['pending', 'paid'].includes(o.status) && <button className="link" onClick={() => move(o, 'shipped')}>Mark shipped</button>}
                {o.status === 'shipped' && <button className="link" onClick={() => move(o, 'delivered')}>Mark delivered</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {orders && !orders.length && <p className="muted">No orders.</p>}
    </section>
  );
}
