import { useState } from 'react';
import { api } from '../../api.js';
import { PageHead } from '../../components/Page.jsx';
import { act, money, useLoad } from '../../util.js';

export default function Listings() {
  const [tab, setTab] = useState('products');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [products, loadProducts] = useLoad(tab === 'products' && `/admin/products?q=${encodeURIComponent(search)}`);
  const [equipment, loadEquipment] = useLoad(tab === 'machines' && `/admin/equipment?q=${encodeURIComponent(search)}`);

  const setListed = (p, is_listed) => act(() => api.patch(`/admin/products/${p.pid}`, { is_listed }), loadProducts);
  const setStatus = (e, status) => act(() => api.patch(`/admin/equipment/${e.eid}`, { status }), loadEquipment);

  return (
    <section>
      <PageHead title="Listings" sub="Unlist products or machines that break the rules." />
      <div className="tabs">
        <button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>Products</button>
        <button className={tab === 'machines' ? 'on' : ''} onClick={() => setTab('machines')}>Machines</button>
      </div>
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); setSearch(q); }}>
        <input placeholder={`Search ${tab}`} value={q} onChange={(e) => setQ(e.target.value)} />
        <button>Search</button>
      </form>

      {tab === 'products' && (
        <table>
          <thead><tr><th>Product</th><th>Brand</th><th>Owner</th><th>Price</th><th>Stock</th><th>Status</th><th /></tr></thead>
          <tbody>
            {products?.map((p) => (
              <tr key={p.pid}>
                <td><strong>{p.pname}</strong><br /><small>{p.type}</small></td>
                <td>{p.brand_name}</td>
                <td>{p.owner_name}</td>
                <td>{money(p.price)}</td>
                <td>{p.stock_qty}</td>
                <td><span className={`badge ${p.is_listed ? 'listed' : 'removed'}`}>{p.is_listed ? 'listed' : 'unlisted'}</span></td>
                <td className="actions">
                  {p.is_listed
                    ? <button className="link danger" onClick={() => setListed(p, false)}>Unlist</button>
                    : <button className="link" onClick={() => setListed(p, true)}>Relist</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'machines' && (
        <table>
          <thead><tr><th>Machine</th><th>Workshop</th><th>Owner</th><th>Rate</th><th>Status</th><th /></tr></thead>
          <tbody>
            {equipment?.map((e) => (
              <tr key={e.eid}>
                <td><strong>{e.model}</strong><br /><small>{e.type_name} · {e.operational_status.replaceAll('_', ' ')}</small></td>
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
      )}
    </section>
  );
}
