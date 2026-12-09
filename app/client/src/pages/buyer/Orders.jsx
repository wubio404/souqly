import { useState } from 'react';
import { api } from '../../api.js';
import { Empty, PageHead } from '../../components/Page.jsx';
import RateForm from '../../components/RateForm.jsx';
import { act, day, money, useLoad } from '../../util.js';

function OrderDetail({ id, reload }) {
  const [o, load] = useLoad(`/buyer/orders/${id}`);
  if (!o) return <p className="muted">Loading…</p>;

  const done = () => { load(); reload(); };
  const cancel = () => {
    if (confirm('Cancel this order? Your payment will be refunded.')) act(() => api.post(`/buyer/orders/${id}/cancel`), done);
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
      <p className="muted">Paid by {o.method} · payment {o.payment_status}{o.delivered_at ? ` · delivered ${day(o.delivered_at)}` : ''}</p>
      {['pending', 'paid'].includes(o.status) && <div><button className="ghost small" onClick={cancel}>Cancel order</button></div>}
      {o.review && <p>Your rating: ★ {o.review.rating} {o.review.comment}</p>}
      {o.status === 'delivered' && !o.review && <RateForm path={`/buyer/orders/${id}/review`} label="Rate this order" onDone={done} />}
    </div>
  );
}

function Order({ o, reload }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="card" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span className="grow"><strong>{o.brands}</strong><br /><small className="muted">{day(o.order_date)} · {o.item_count} items</small></span>
        <span className="price">{money(o.total_price)}</span>
        <span className={`badge ${o.status}`}>{o.status}</span>
      </summary>
      {open && <OrderDetail id={o.order_id} reload={reload} />}
    </details>
  );
}

export default function Orders() {
  const [orders, load, error] = useLoad('/buyer/orders');

  return (
    <section>
      <PageHead title="My orders" sub="Open an order to see its items, cancel it or rate it." />
      {error && <p className="error">{error}</p>}
      {orders?.map((o) => <Order key={o.order_id} o={o} reload={load} />)}
      {orders && !orders.length && <Empty>You have no orders yet.</Empty>}
    </section>
  );
}
