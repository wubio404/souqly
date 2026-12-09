import { useState } from 'react';
import { Link } from 'react-router';
import { Empty, PageHead, Thumb } from '../../components/Page.jsx';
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
      <PageHead title="Shop local brands" sub="Handmade and small-batch products from Egyptian makers." />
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
          <Link key={b.store_id} to={`/brands/${b.store_id}`} className="tile">
            <Thumb name={b.brand_name} />
            <div className="body">
              <h3>{b.brand_name}</h3>
              <p className="muted">{b.description}</p>
              <small>{stars(b.avg_rating)} · {b.available_products} products · by {b.owner_name}</small>
            </div>
          </Link>
        ))}
      </div>
      {brands && !brands.length && <Empty>No brands found. Try another search.</Empty>}
    </section>
  );
}
