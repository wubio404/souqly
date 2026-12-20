import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import EntityImage from '../../components/EntityImage.jsx';
import { AlertIcon, CartIcon, StoreIcon, TrashIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PaymentMethodRadio from '../../components/PaymentMethodRadio.jsx';
import PaymentModal from '../../components/PaymentModal.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import QtyStepper from '../../components/QtyStepper.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { cart, methods } from '../../util.js';

export default function Cart() {
  useTitle('Cart');
  const [items, setItems] = useState(cart.get());
  const [statusMap, setStatusMap] = useState(null);
  const [method, setMethod] = useState(methods[0][0]);
  const [paying, setPaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const checkCatalog = () => {
    const pids = items.map((i) => i.pid).filter(Boolean);
    if (!pids.length) {
      setStatusMap(new Map());
      return;
    }
    api.get(`/catalog/products-status?pids=${pids.join(',')}`)
      .then((rows) => {
        const map = new Map();
        for (const r of rows || []) map.set(Number(r.pid), r);
        setStatusMap(map);
      })
      .catch(() => {});
  };

  useEffect(checkCatalog, [items]);
  useRefreshOnFocus(checkCatalog);

  const unavailableItems = useMemo(() => {
    if (!statusMap) return [];
    return items.filter((i) => {
      const live = statusMap.get(Number(i.pid));
      return !live || !live.is_listed || !live.seller_active || Number(live.stock_qty) < i.qty;
    });
  }, [items, statusMap]);

  const save = (next) => {
    cart.set(next);
    setItems(next);
  };
  const setQty = (pid, qty) => save(items.map((i) => (i.pid === pid ? { ...i, qty } : i)));
  const remove = (pid) => save(items.filter((i) => i.pid !== pid));

  const grouped = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      const key = item.brand_name || 'Local brand';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    return [...map.entries()];
  }, [items]);

  const totalCount = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const submitOrder = async () => {
    setError('');
    setBusy(true);
    try {
      await api.post('/buyer/orders', {
        items: items.map((i) => ({ pid: i.pid, qty: i.qty })),
        method,
      });
      save([]);
      toast.success('Order placed');
      navigate('/orders');
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setBusy(false);
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (method !== 'cash') {
      setPaying(true);
      return;
    }
    try {
      await submitOrder();
    } catch {
      // handled in submitOrder
    }
  };

  return (
    <section>
      <PageHead title="Your cart" />

      {!items.length && (
        <Empty
          icon={<CartIcon size={22} />}
          title="Your cart is empty"
          action={<Link to="/brands" className="button">Start shopping</Link>}
        />
      )}

      {items.length > 0 && (
        <div className="cart-layout">
          <div>
            {unavailableItems.length > 0 && (
              <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
                <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  Some items in your cart are no longer available ({unavailableItems.map((i) => i.pname).join(', ')}). Please remove them before placing your order.
                </span>
              </div>
            )}
            {grouped.map(([brandName, list]) => (
              <div key={brandName} className="cart-group">
                <div className="cart-group-head">
                  <StoreIcon size={16} />
                  <span>{brandName}</span>
                </div>
                {list.map((i) => {
                  const live = statusMap?.get(Number(i.pid));
                  const isMissingOrUnlisted = statusMap && (!live || !live.is_listed || !live.seller_active);
                  const lowLiveStock = statusMap && live && live.is_listed && live.seller_active && Number(live.stock_qty) < i.qty;
                  return (
                  <div key={i.pid} className="cart-item-row">
                    <div className="cart-item-thumb">
                      <EntityImage
                        src={i.image_url}
                        alt={i.pname}
                        fallbackName={i.pname}
                        variant="thumbnail"
                        aspectClass="aspect-square"
                        className="cart-item-img"
                      />
                    </div>
                    <div className="min-w-0">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                        <h3 style={{ margin: 0 }}>{i.pname}</h3>
                        {isMissingOrUnlisted && (
                          <span className="badge removed">No longer available</span>
                        )}
                        {lowLiveStock && (
                          <span className="badge pending">
                            {Number(live.stock_qty) <= 0 ? 'Out of stock' : `Only ${live.stock_qty} left`}
                          </span>
                        )}
                      </div>
                      <div className="muted caption" style={{ marginBottom: '0.6rem' }}>
                        Unit price: <PriceTag value={i.price} size="sm" />
                      </div>
                      <QtyStepper
                        value={i.qty}
                        min={1}
                        max={Math.max(1, (live?.stock_qty ?? i.stock_qty) || 999)}
                        disabled={Boolean(isMissingOrUnlisted)}
                        onChange={(qty) => setQty(i.pid, qty)}
                      />
                    </div>
                    <div className="cart-item-actions">
                      <PriceTag value={i.price * i.qty} size="md" />
                      <button
                        type="button"
                        className="link danger caption"
                        onClick={() => remove(i.pid)}
                      >
                        <TrashIcon size={14} /> Remove
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            ))}
          </div>

          <form className="summary-card" onSubmit={placeOrder}>
            <h2 style={{ margin: 0, fontSize: '1.3rem' }}>Order summary</h2>
            <div className="summary-line">
              <span className="muted">Items ({totalCount})</span>
              <PriceTag value={total} size="sm" />
            </div>
            <div className="summary-total">
              <span>Total</span>
              <PriceTag value={total} size="lg" />
            </div>

            <div className="field">
              <span className="field-label">Pay with</span>
              <PaymentMethodRadio value={method} onChange={setMethod} name="cart_payment_method" />
            </div>

            {error && (
              <div className="alert-error" role="alert">
                <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="full-width" disabled={busy || unavailableItems.length > 0}>
              {busy ? 'Placing order…' : method === 'cash' ? 'Place order' : 'Continue to payment'}
            </button>
          </form>
        </div>
      )}

      {paying && (
        <PaymentModal
          method={method}
          amount={total}
          summary={`${totalCount} ${totalCount === 1 ? 'item' : 'items'}`}
          onConfirm={submitOrder}
          onClose={() => setPaying(false)}
        />
      )}
    </section>
  );
}
