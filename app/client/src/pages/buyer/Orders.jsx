import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { AlertIcon, TruckIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import RateForm from '../../components/RateForm.jsx';
import Stars from '../../components/Stars.jsx';
import useTitle from '../../useTitle.js';
import { act, day, money, useLoad } from '../../util.js';

function OrderDetail({ id, reload }) {
  const [o, load] = useLoad(`/buyer/orders/${id}`);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!o) return <div className="skeleton" style={{ height: 96 }} />;

  const done = () => {
    load();
    reload();
  };

  return (
    <div className="detail">
      <div className="table-wrap" style={{ marginBottom: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Brand</th>
              <th>Qty</th>
              <th>Unit price</th>
            </tr>
          </thead>
          <tbody>
            {o.items.map((i) => (
              <tr key={i.pname + i.brand_name}>
                <td><strong>{i.pname}</strong></td>
                <td>{i.brand_name}</td>
                <td className="mono">{i.qty}</td>
                <td className="mono">{money(i.unit_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="order-card-foot">
        <span className="muted caption">
          Paid by {o.method} · payment {o.payment_status}
          {o.delivered_at ? ` · delivered ${day(o.delivered_at)}` : ''}
        </span>
        <div className="actions">
          {['pending', 'paid'].includes(o.status) && (
            <button
              type="button"
              className="danger-outline small"
              onClick={() => setConfirmCancel(true)}
            >
              Cancel order
            </button>
          )}
          {o.status === 'delivered' && !o.review && (
            <RateForm path={`/buyer/orders/${id}/review`} label="Rate this order" onDone={done} />
          )}
        </div>
      </div>

      {o.review && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Stars rating={o.review.rating} />
          {o.review.comment && <span className="muted caption">{o.review.comment}</span>}
        </div>
      )}

      {confirmCancel && (
        <ConfirmDialog
          title="Cancel order"
          message="Cancel this order? Your payment will be refunded."
          confirmLabel="Cancel order"
          onConfirm={() => act(() => api.post(`/buyer/orders/${id}/cancel`), done, 'Order cancelled')}
          onClose={() => setConfirmCancel(false)}
        />
      )}
    </div>
  );
}

function OrderCard({ o, reload }) {
  const [open, setOpen] = useState(false);

  return (
    <article className="order-card">
      <div className="order-card-head">
        <div>
          <strong>{o.brands}</strong>
          <div className="muted caption mono">
            {day(o.order_date)} · {o.item_count} {o.item_count === 1 ? 'item' : 'items'}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <PriceTag value={o.total_price} />
          <span className={`badge ${o.status}`}>{o.status}</span>
          <button
            type="button"
            className="secondary small"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Hide items' : 'View details'}
          </button>
        </div>
      </div>
      {open && (
        <div className="order-card-body">
          <OrderDetail id={o.order_id} reload={reload} />
        </div>
      )}
    </article>
  );
}

export default function Orders() {
  useTitle('My orders');
  const [orders, load, error] = useLoad('/buyer/orders');

  return (
    <section>
      <PageHead title="My orders" sub="Inspect items, cancel eligible orders or leave a rating." />

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!orders && !error && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="skeleton" style={{ height: 84 }} />
          <div className="skeleton" style={{ height: 84 }} />
        </div>
      )}

      {orders?.map((o) => <OrderCard key={o.order_id} o={o} reload={load} />)}

      {orders && !orders.length && (
        <Empty
          icon={<TruckIcon size={22} />}
          title="No orders yet"
          action={<Link to="/brands" className="button">Browse local brands</Link>}
        >
          Your placed orders and delivery updates will appear here.
        </Empty>
      )}
    </section>
  );
}
