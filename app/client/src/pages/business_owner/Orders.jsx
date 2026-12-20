import { useMemo, useState } from 'react';
import { api } from '../../api.js';
import { AlertIcon, TruckIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import { ReviewStatusPill, ReviewViewer, extractReceivedReview } from '../../components/ReviewBadge.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import useTitle from '../../useTitle.js';
import { act, day, useLoad } from '../../util.js';

const tabs = [
  ['', 'All', null],
  ['pending', 'Pending', ['pending', 'processing']],
  ['paid', 'Paid', ['paid']],
  ['shipped', 'Shipped', ['shipped']],
  ['delivered', 'Delivered', ['delivered']],
  ['cancelled', 'Cancelled', ['cancelled']],
];

function orderPriority(o) {
  if (o.status === 'pending' || o.status === 'processing' || o.status === 'paid') return 1;
  if (o.status === 'shipped') return 2;
  if (o.status === 'delivered') return 3;
  return 4;
}

function sortBoOrders(list) {
  return [...list].sort((a, b) => {
    const pa = orderPriority(a);
    const pb = orderPriority(b);
    if (pa !== pb) return pa - pb;
    return new Date(b.order_date) - new Date(a.order_date) || b.order_id - a.order_id;
  });
}

export default function Orders() {
  useTitle('Customer orders');
  const [status, setStatus] = useState('');
  const [orders, load, error] = useLoad('/bo/orders');
  const [seenIds, setSeenIds] = useState(() => new Set());
  useRefreshOnFocus(load);

  const markSeen = (reviewId) => {
    setSeenIds((prev) => new Set(prev).add(reviewId));
  };

  const ordered = useMemo(() => (orders ? sortBoOrders(orders) : null), [orders]);

  const inTab = (key) => {
    if (!ordered) return [];
    const allowed = tabs.find((t) => t[0] === key)?.[2];
    return allowed ? ordered.filter((o) => allowed.includes(o.status)) : ordered;
  };

  const shown = inTab(status);

  const move = (o, next) =>
    act(() => api.patch(`/bo/orders/${o.order_id}/status`, { status: next }), load, `Order marked ${next}`);

  return (
    <section>
      <PageHead title="Customer orders" />
      <div className="tabs">
        {tabs.map(([v, t]) => (
          <button key={v} type="button" className={status === v ? 'on' : ''} onClick={() => setStatus(v)}>
            {t} ({inTab(v).length})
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
          <div className="skeleton" style={{ height: 110 }} />
          <div className="skeleton" style={{ height: 110 }} />
        </div>
      )}

      {shown.map((o) => {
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                <PriceTag value={o.my_total} />
                {o.overall_status && o.overall_status !== o.status && (
                  <span className="pill-subtle">
                    Order overall: {o.overall_status} (waiting on other brands)
                  </span>
                )}
                <span className={`badge ${o.status}`}>{o.status}</span>
                <ReviewStatusPill
                  review={review}
                  locallyViewed={Boolean(review?.reviewId && seenIds.has(review.reviewId))}
                />
              </div>
            </div>
            <div className="order-card-body">
              <div style={{ display: 'grid', gap: '0.35rem' }}>
                <div><strong>Items:</strong> {o.items}</div>
                <div className="muted caption">
                  <strong>Deliver to:</strong> {o.street}, {o.city}, {o.governorate}
                </div>
              </div>
              {review && (
                <ReviewViewer
                  review={review}
                  authorLabel="From Buyer"
                  onSeen={markSeen}
                />
              )}
              {(['pending', 'processing', 'paid', 'shipped'].includes(o.status)) && (
                <div className="order-card-foot">
                  <span className="muted caption">
                    {Number(o.total_brands) > 1 ? 'Your brand fulfilment action' : 'Fulfilment action'}
                  </span>
                  <div className="actions">
                    {['pending', 'processing', 'paid'].includes(o.status) && (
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

      {ordered && !shown.length && (
        <Empty icon={<TruckIcon size={22} />} title="No orders here" />
      )}
    </section>
  );
}
