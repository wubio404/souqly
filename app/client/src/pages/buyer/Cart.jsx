import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { cart, methods, money } from '../../util.js';

export default function Cart() {
  const [items, setItems] = useState(cart.get());
  const navigate = useNavigate();

  const save = (next) => {
    cart.set(next);
    setItems(next);
  };
  const setQty = (pid, qty) => save(items.map((i) => (i.pid === pid ? { ...i, qty } : i)));
  const remove = (pid) => save(items.filter((i) => i.pid !== pid));
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const placeOrder = async (v) => {
    await api.post('/buyer/orders', { items: items.map((i) => ({ pid: i.pid, qty: i.qty })), method: v.method });
    save([]);
    navigate('/orders');
  };

  if (!items.length) return <section><h1>Your cart</h1><p className="muted">Your cart is empty. <Link to="/brands">Start shopping</Link></p></section>;

  return (
    <section>
      <h1>Your cart</h1>
      <table>
        <thead><tr><th>Product</th><th>Brand</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th /></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.pid}>
              <td>{i.pname}</td>
              <td>{i.brand_name}</td>
              <td>{money(i.price)}</td>
              <td><input type="number" min="1" max={i.stock_qty} value={i.qty} onChange={(e) => setQty(i.pid, Math.max(1, Number(e.target.value)))} /></td>
              <td>{money(i.price * i.qty)}</td>
              <td className="actions"><button className="link danger" onClick={() => remove(i.pid)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="narrow">
        <h3>Total: {money(total)}</h3>
        <Form submitLabel="Place order and pay" onSubmit={placeOrder}>
          <Field label="Pay with" name="method" options={methods} />
        </Form>
      </div>
    </section>
  );
}
