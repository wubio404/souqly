import { useState } from 'react';
import { api } from '../../api.js';
import { AlertIcon, TruckIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import ReviewBadge, { extractReceivedReview } from '../../components/ReviewBadge.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import useTitle from '../../useTitle.js';
import { act, day, useLoad } from '../../util.js';

const statuses = [['', 'All'], ['paid', 'Paid'], ['pending', 'Pending'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']];

export default function Orders() {
  useTitle('Customer orders');
  const [status, setStatus] = useState('');
  const [orders, load, error] = useLoad(`/bo/orders?status=${status}`);
  useRefreshOnFocus(load);

  const move = (o, next) =>
    act(() => api.patch(`/bo/orders/${o.order_id}/status`, { status: next }), load, `Order marked ${next}`);

  return (
    <section>
      <PageHead title="Customer orders" />
      <div className="tabs">
        {statuses.map(([v, t]) => (
          <button key={v} type="button" className={status === v ? 'on' : ''} onClick={() => setStatus(v)}>
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {orders?.map((o) => {
        const review = extractReceivedReview(o, 'bo_order');
        return (
          <article key={o.order_id} className="order-card">
            <div className="order-card-head">
              <div>
                <strong>{o.buyer_name}</strong>
                <div className="muted caption mono">
                  {day(o.order_date)} {o.buyer_phone ? `· ${o.buyer_phone}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <PriceTag value={o.my_total} />
                <span className={`badge ${o.status}`}>{o.status}</span>
              </div>
            </div>
            <div className="order-card-body">
              <div style={{ display: 'grid', gap: '0.35rem' }}>
                <div><strong>Items:</strong> {o.items}</div>
                <div className="muted caption">
                  <strong>Deliver to:</strong> {o.street}, {o.city}, {o.governorate}
                </div>
              </div>
              {review && <ReviewBadge review={review} />}
              {(['pending', 'paid', 'shipped'].includes(o.status)) && (
                <div className="order-card-foot">
                  <span className="muted caption">Fulfilment action</span>
                  <div className="actions">
                    {['pending', 'paid'].includes(o.status) && (
                      <button type="button" className="small" onClick={() => move(o, 'shipped')}>
                        Mark shipped
                      </button>
                    )}
                    {o.status === 'shipped' && (
                      <button type="button" className="small" onClick={() => move(o, 'delivered')}>
                        Mark delivered
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </article>
        );
      })}

      {orders && !orders.length && (
        <Empty icon={<TruckIcon size={22} />} title="No orders here" />
      )}
    </section>
  );
}
