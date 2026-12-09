import { useState } from 'react';
import { api } from '../../api.js';
import RateForm from '../../components/RateForm.jsx';
import { act, day, money, useLoad } from '../../util.js';

function OrderDetail({ id, reload }) {
  const [o, load] = useLoad(`/buyer/orders/${id}`);
  if (!o) return <p className="muted">Loading…</p>;

  const cancel = () => {
    if (confirm('Cancel this order? Your payment will be refunded.')) act(() => api.post(`/buyer/orders/${id}/cancel`), () => { load(); reload(); });
  };

  return (
    <div className="detail">
      <table>
        <thead><tr><th>Product</th><th>Brand</th><th>Qty</th><th>Unit price</th></tr></thead>
        <tbody>
          {o.items.map((i) => (
            <tr key={i.pname + i.brand_name}><td>{i.pname}</td><td>{i.brand_name}</td><td>{i.qty}</td><td>{money(i.unit_price)}</td></tr>
          ))}
        </tbody>
      </table>
      <p>Paid by {o.method} · payment {o.payment_status}{o.delivered_at ? ` · delivered ${day(o.delivered_at)}` : ''}</p>
      {['pending', 'paid'].includes(o.status) && <button className="link danger" onClick={cancel}>Cancel order</button>}
      {o.review && <p>Your rating: ★ {o.review.rating} {o.review.comment}</p>}
      {o.status === 'delivered' && !o.review && <RateForm path={`/buyer/orders/${id}/review`} label="Rate this order" onDone={() => { load(); reload(); }} />}
    </div>
  );
}

function Order({ o, reload }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="card" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        {day(o.order_date)} · {o.brands} · {o.item_count} items · {money(o.total_price)} <span className={`badge ${o.status}`}>{o.status}</span>
      </summary>
      {open && <OrderDetail id={o.order_id} reload={reload} />}
    </details>
  );
}

export default function Orders() {
  const [orders, load, error] = useLoad('/buyer/orders');

  return (
    <section>
      <h1>My orders</h1>
      {error && <p className="error">{error}</p>}
      {orders?.map((o) => <Order key={o.order_id} o={o} reload={load} />)}
      {orders && !orders.length && <p className="muted">You have no orders yet.</p>}
    </section>
  );
}
