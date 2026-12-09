import { Link, useParams } from 'react-router';
import { useAuth } from '../../auth.jsx';
import { cart, money, stars, useLoad } from '../../util.js';

export default function Brand() {
  const { id } = useParams();
  const { user } = useAuth();
  const [brand, , error] = useLoad(`/catalog/brands/${id}`);

  if (error) return <p className="error">{error}</p>;
  if (!brand) return null;

  const add = (e, p) => {
    e.preventDefault();
    const qty = Number(new FormData(e.currentTarget).get('qty'));
    cart.add(p, brand.brand_name, qty);
    alert(`${qty} × ${p.pname} added to your cart`);
  };

  return (
    <section>
      <Link to="/brands">← All brands</Link>
      <h1>{brand.brand_name}</h1>
      <p className="muted">{brand.description} · {stars(brand.avg_rating)} · by {brand.owner_name}</p>
      <div className="grid">
        {brand.products.map((p) => (
          <div key={p.pid} className="card">
            <h3>{p.pname}</h3>
            <p className="muted">{p.type}{p.weight ? ` · ${p.weight} kg` : ''}</p>
            <p>{p.description}</p>
            <p><strong>{money(p.price)}</strong> · {p.stock_qty > 0 ? `${p.stock_qty} in stock` : 'Out of stock'}</p>
            {user?.user_type === 'buyer' && p.stock_qty > 0 && (
              <form className="toolbar" onSubmit={(e) => add(e, p)}>
                <input name="qty" type="number" min="1" max={p.stock_qty} defaultValue="1" />
                <button>Add to cart</button>
              </form>
            )}
            {!user && <Link to="/login">Log in to buy</Link>}
          </div>
        ))}
      </div>
      {!brand.products.length && <p className="muted">No products yet.</p>}
    </section>
  );
}
