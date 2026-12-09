import { useState } from 'react';
import { Link } from 'react-router';
import { stars, useLoad } from '../../util.js';

export default function Brands() {
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [path, setPath] = useState('/catalog/brands');
  const [types] = useLoad('/catalog/product-types');
  const [brands, , error] = useLoad(path);

  const search = (e) => {
    e.preventDefault();
    setPath(`/catalog/brands?${new URLSearchParams({ q, type })}`);
  };

  return (
    <section>
      <h1>Shop local brands</h1>
      <form className="toolbar" onSubmit={search}>
        <input placeholder="Search brands" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All categories</option>
          {types?.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button>Search</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {brands?.map((b) => (
          <Link key={b.store_id} to={`/brands/${b.store_id}`} className="card plain">
            <h3>{b.brand_name}</h3>
            <p className="muted">{b.description}</p>
            <small>{stars(b.avg_rating)} · {b.available_products} products · by {b.owner_name}</small>
          </Link>
        ))}
      </div>
      {brands && !brands.length && <p className="muted">No brands found.</p>}
    </section>
  );
}
