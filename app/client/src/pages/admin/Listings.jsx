import { useState } from 'react';
import { api } from '../../api.js';
import { act, money, useLoad } from '../../util.js';

function Search({ onSearch }) {
  const [q, setQ] = useState('');
  return (
    <form className="toolbar" onSubmit={(e) => { e.preventDefault(); onSearch(q); }}>
      <input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <button>Search</button>
    </form>
  );
}

export default function Listings() {
  const [pq, setPq] = useState('');
  const [eq, setEq] = useState('');
  const [products, loadProducts] = useLoad(`/admin/products?q=${encodeURIComponent(pq)}`);
  const [equipment, loadEquipment] = useLoad(`/admin/equipment?q=${encodeURIComponent(eq)}`);

  const setListed = (p, is_listed) => act(() => api.patch(`/admin/products/${p.pid}`, { is_listed }), loadProducts);
  const setStatus = (e, status) => act(() => api.patch(`/admin/equipment/${e.eid}`, { status }), loadEquipment);

  return (
    <section>
      <h1>Products</h1>
      <Search onSearch={setPq} />
      <table>
        <thead><tr><th>Product</th><th>Brand</th><th>Owner</th><th>Price</th><th>Stock</th><th>Status</th><th /></tr></thead>
        <tbody>
          {products?.map((p) => (
            <tr key={p.pid}>
              <td>{p.pname}<br /><small className="muted">{p.type}</small></td>
              <td>{p.brand_name}</td>
              <td>{p.owner_name}</td>
              <td>{money(p.price)}</td>
              <td>{p.stock_qty}</td>
              <td><span className={`badge ${p.is_listed ? 'active' : 'banned'}`}>{p.is_listed ? 'listed' : 'unlisted'}</span></td>
              <td className="actions">
                {p.is_listed
                  ? <button className="link danger" onClick={() => setListed(p, false)}>Unlist</button>
                  : <button className="link" onClick={() => setListed(p, true)}>Relist</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h1>Machines</h1>
      <Search onSearch={setEq} />
      <table>
        <thead><tr><th>Machine</th><th>Workshop</th><th>Owner</th><th>Rate</th><th>Status</th><th /></tr></thead>
        <tbody>
          {equipment?.map((e) => (
            <tr key={e.eid}>
              <td>{e.model}<br /><small className="muted">{e.type_name} · {e.operational_status.replaceAll('_', ' ')}</small></td>
              <td>{e.wname}, {e.city}</td>
              <td>{e.owner_name}</td>
              <td>{money(e.renting_price_per_hour)} / h</td>
              <td><span className={`badge ${e.status}`}>{e.status}</span></td>
              <td className="actions">
                {e.status === 'listed'
                  ? <button className="link danger" onClick={() => setStatus(e, 'removed')}>Unlist</button>
                  : <button className="link" onClick={() => setStatus(e, 'listed')}>Relist</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
