import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import EntityImage from '../../components/EntityImage.jsx';
import { AlertIcon, TruckIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import RateForm from '../../components/RateForm.jsx';
import Stars from '../../components/Stars.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import useTitle from '../../useTitle.js';
import { act, day, money, useLoad } from '../../util.js';

const tabs = [
  ['all', 'All', null],
  ['active', 'Active', ['pending', 'paid', 'shipped']],
  ['delivered', 'Delivered', ['delivered']],
  ['cancelled', 'Cancelled', ['cancelled']],
];

function buyerOrderPriority(o) {
  if (o.status === 'pending' || o.status === 'paid' || o.status === 'shipped') return 1;
  if (o.status === 'delivered' && !o.rated) return 2;
  if (o.status === 'delivered') return 3;
  return 4;
}

function sortBuyerOrders(list) {
  return [...list].sort((a, b) => {
    const pa = buyerOrderPriority(a);
    const pb = buyerOrderPriority(b);
    if (pa !== pb) return pa - pb;
    return new Date(b.order_date) - new Date(a.order_date) || b.order_id - a.order_id;
  });
}

function OrderDetail({ id, onRated }) {
  const [o, load] = useLoad(`/buyer/orders/${id}`);
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!o) return <div className="skeleton" style={{ height: 96 }} />;

  const done = () => {
    load();
    onRated(id);
  };

  const cancelDone = () => {
    load();
    onRated();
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
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {o.items.map((i) => (
              <tr key={i.pname + i.brand_name}>
                <td>
                  <div className="table-entity-cell">
                    <EntityImage
                      src={i.image_url}
                      alt={i.pname}
                      fallbackName={i.pname}
                      variant="thumbnail"
                      aspectClass="aspect-square"
                    />
                    <strong className="table-entity-text">{i.pname}</strong>
                  </div>
                </td>
                <td>{i.brand_name}</td>
                <td className="mono">{i.qty}</td>
                <td className="mono">{money(i.unit_price)}</td>
                <td>
                  <span className={`badge ${i.item_status || o.status}`}>
                    {i.item_status || o.status}
                  </span>
                </td>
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
          {o.can_cancel && (
            <button
              type="button"
              className="danger-outline small"
              onClick={() => setConfirmCancel(true)}
            >
              Cancel order
            </button>
          )}
          {!o.can_cancel && ['pending', 'paid'].includes(o.status) && (
            <span className="muted caption">Cannot cancel — some items already shipped</span>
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
          <RateForm path={`/buyer/orders/${id}/review`} existing={o.review} onDone={done} />
        </div>
      )}

      {confirmCancel && (
        <ConfirmDialog
          title="Cancel order"
          message="Cancel this order? Your payment will be refunded."
          confirmLabel="Cancel order"
          onConfirm={() => act(() => api.post(`/buyer/orders/${id}/cancel`), cancelDone, 'Order cancelled')}
          onClose={() => setConfirmCancel(false)}
        />
      )}
    </div>
  );
}

function OrderCard({ o, onRated }) {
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <PriceTag value={o.total_price} />
          {o.status === 'delivered' && (
            <span className={`badge ${o.rated ? 'active' : 'pending'}`}>
              {o.rated ? 'Rated' : 'Not Rated'}
            </span>
          )}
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
          <OrderDetail id={o.order_id} onRated={onRated} />
        </div>
      )}
    </article>
  );
}

export default function Orders() {
  useTitle('My orders');
  const [orders, load, error] = useLoad('/buyer/orders');
  useRefreshOnFocus(load);
  const [tab, setTab] = useState('all');
  const [ratedIds, setRatedIds] = useState(() => new Set());

  const handleRated = (ratedId) => {
    if (ratedId != null) {
      setRatedIds((prev) => new Set(prev).add(ratedId));
    }
    load();
  };

  const ordered = useMemo(() => {
    if (!orders) return null;
    const withRated = orders.map((o) => (ratedIds.has(o.order_id) ? { ...o, rated: true } : o));
    return sortBuyerOrders(withRated);
  }, [orders, ratedIds]);

  const inTab = (key) => {
    if (!ordered) return [];
    const allowed = tabs.find((t) => t[0] === key)?.[2];
    return allowed ? ordered.filter((o) => allowed.includes(o.status)) : ordered;
  };

  const shown = inTab(tab);

  return (
    <section>
      <PageHead title="My orders" />

      <div className="tabs">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>
            {label} ({inTab(key).length})
          </button>
        ))}
      </div>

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

      {shown.map((o) => <OrderCard key={o.order_id} o={o} onRated={handleRated} />)}

      {ordered && !shown.length && (
        <Empty
          icon={<TruckIcon size={22} />}
          title={ordered.length ? 'Nothing in this tab' : 'No orders yet'}
          action={!ordered.length && <Link to="/brands" className="button">Browse local brands</Link>}
        />
      )}
    </section>
  );
}
