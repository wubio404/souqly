import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAuth } from '../../auth.jsx';
import { Empty, PageHead, Thumb } from '../../components/Page.jsx';
import { cart, money, stars, useLoad } from '../../util.js';

export default function Brand() {
  const { id } = useParams();
  const { user } = useAuth();
  const [brand, , error] = useLoad(`/catalog/brands/${id}`);
  const [added, setAdded] = useState(null);

  if (error) return <p className="error">{error}</p>;
  if (!brand) return null;

  const add = (e, p) => {
    e.preventDefault();
    cart.add(p, brand.brand_name, Number(new FormData(e.currentTarget).get('qty')));
    setAdded(p.pid);
  };

  return (
    <section>
      <Link to="/brands" className="back">← All brands</Link>
      <PageHead title={brand.brand_name} sub={`${brand.description ?? ''} · ${stars(brand.avg_rating)} · by ${brand.owner_name}`}>
        {user?.user_type === 'buyer' && <Link to="/cart" className="button ghost">View cart</Link>}
      </PageHead>
      <div className="grid">
        {brand.products.map((p) => (
          <div key={p.pid} className="tile">
            <Thumb name={p.pname} />
            <div className="body">
              <h3>{p.pname}</h3>
              <small>{p.type}{p.weight ? ` · ${p.weight} kg` : ''}</small>
              <p className="muted">{p.description}</p>
              <p><span className="price">{money(p.price)}</span> <small>{p.stock_qty > 0 ? `· ${p.stock_qty} in stock` : ''}</small></p>
            </div>
            <div className="foot">
              {p.stock_qty === 0 && <span className="badge cancelled">Out of stock</span>}
              {user?.user_type === 'buyer' && p.stock_qty > 0 && (
                <form className="inline" onSubmit={(e) => add(e, p)}>
                  <input name="qty" type="number" min="1" max={p.stock_qty} defaultValue="1" />
                  <button>{added === p.pid ? 'Added ✓' : 'Add to cart'}</button>
                </form>
              )}
              {!user && <Link to="/login">Log in to buy</Link>}
            </div>
          </div>
        ))}
      </div>
      {!brand.products.length && <Empty>This brand has no products yet.</Empty>}
    </section>
  );
}
