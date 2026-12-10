import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import { AlertIcon, CartIcon, StoreIcon, TrashIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import Placeholder from '../../components/Placeholder.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import QtyStepper from '../../components/QtyStepper.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { cart, methods } from '../../util.js';

export default function Cart() {
  useTitle('Cart');
  const [items, setItems] = useState(cart.get());
  const [method, setMethod] = useState(methods[0][0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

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

  const placeOrder = async (e) => {
    e.preventDefault();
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
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <PageHead title="Your cart" sub="Items can come from several brands in one order." />

      {!items.length && (
        <Empty
          icon={<CartIcon size={22} />}
          title="Your cart is empty"
          action={<Link to="/brands" className="button">Start shopping</Link>}
        >
          Browse local brands and add small-batch goods to check out together.
        </Empty>
      )}

      {items.length > 0 && (
        <div className="cart-layout">
          <div>
            {grouped.map(([brandName, list]) => (
              <div key={brandName} className="cart-group">
                <div className="cart-group-head">
                  <StoreIcon size={16} />
                  <span>{brandName}</span>
                </div>
                {list.map((i) => (
                  <div key={i.pid} className="cart-item-row">
                    <div className="cart-item-thumb">
                      <Placeholder name={i.pname} kind="product" ratio="1/1" compact />
                    </div>
                    <div>
                      <h3 style={{ margin: '0 0 0.25rem' }}>{i.pname}</h3>
                      <div className="muted caption" style={{ marginBottom: '0.6rem' }}>
                        Unit price: <PriceTag value={i.price} size="sm" />
                      </div>
                      <QtyStepper
                        value={i.qty}
                        min={1}
                        max={Math.max(1, i.stock_qty || 999)}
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
                ))}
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
              <div className="pay-methods" role="radiogroup" aria-label="Payment method">
                {methods.map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={method === val}
                    className={`pay-card ${method === val ? 'selected' : ''}`}
                    onClick={() => setMethod(val)}
                  >
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="alert-error" role="alert">
                <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="full-width" disabled={busy}>
              {busy ? 'Placing order…' : 'Place order and pay'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
