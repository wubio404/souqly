import { useState } from 'react';
import { api } from '../../api.js';
import EntityImage from '../../components/EntityImage.jsx';
import { AlertIcon, SearchIcon, StoreIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import useTitle from '../../useTitle.js';
import { act, useLoad } from '../../util.js';

export default function Listings() {
  useTitle('Listings');
  const [tab, setTab] = useState('products');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [products, loadProducts, prodError, prodStatus] = useLoad(tab === 'products' && `/admin/products?q=${encodeURIComponent(search)}`);
  const [equipment, loadEquipment, equipError, equipStatus] = useLoad(tab === 'machines' && `/admin/equipment?q=${encodeURIComponent(search)}`);
  useRefreshOnFocus(() => {
    if (tab === 'products') loadProducts();
    else loadEquipment();
  });

  const setListed = (p, is_listed) =>
    act(
      () => api.patch(`/admin/products/${p.pid}`, { is_listed }),
      loadProducts,
      is_listed ? `${p.pname} relisted` : `${p.pname} unlisted`,
    );

  const setStatus = (e, status) =>
    act(
      () => api.patch(`/admin/equipment/${e.eid}`, { status }),
      loadEquipment,
      status === 'listed' ? `${e.model} relisted` : `${e.model} unlisted`,
    );

  const error = tab === 'products' ? prodError : equipError;
  const errorStatus = tab === 'products' ? prodStatus : equipStatus;

  return (
    <section>
      <PageHead title="Listings" />

      <div className="tabs">
        <button type="button" className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>
          Products
        </button>
        <button type="button" className={tab === 'machines' ? 'on' : ''} onClick={() => setTab('machines')}>
          Machines
        </button>
      </div>

      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(q);
        }}
      >
        <div className="shop-search-inline">
          <SearchIcon size={16} className="shop-search-ico" />
          <input
            type="search"
            aria-label={`Search ${tab}`}
            placeholder={`Search ${tab}`}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <button type="submit">Search</button>
      </form>

      {error && (
        <div className={errorStatus === 404 ? 'alert-info' : 'alert-error'} role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorStatus === 404 ? 'This section is waiting for the backend endpoint.' : error}</span>
        </div>
      )}

      {tab === 'products' && !products && !prodError && <div className="skeleton" style={{ height: 220 }} />}

      {tab === 'products' && products?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Brand</th>
                <th>Owner</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.pid}>
                  <td>
                    <div className="table-entity-cell">
                      <EntityImage
                        src={p.image_url}
                        alt={p.pname}
                        fallbackName={p.pname}
                        variant="thumbnail"
                        aspectClass="aspect-square"
                      />
                      <div className="table-entity-text">
                        <strong>{p.pname}</strong>
                        {p.type && (
                          <>
                            <br />
                            <small>{p.type}</small>
                          </>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{p.brand_name}</td>
                  <td>{p.owner_name}</td>
                  <td><PriceTag value={p.price} size="sm" /></td>
                  <td>
                    <span className={`badge ${p.stock_qty <= 0 ? 'removed' : p.stock_qty <= 5 ? 'pending' : 'available'}`}>
                      {p.stock_qty <= 0 ? 'Out of stock' : p.stock_qty <= 5 ? `Low stock: ${p.stock_qty}` : `${p.stock_qty} in stock`}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${p.is_listed ? 'listed' : 'removed'}`}>
                      {p.is_listed ? 'listed' : p.admin_unlisted ? 'Unlisted by Admin' : 'Unlisted by owner'}
                    </span>
                  </td>
                  <td className="actions">
                    <div className="row-actions">
                      {p.is_listed ? (
                        <button type="button" className="danger-outline small" onClick={() => setListed(p, false)}>
                          Unlist
                        </button>
                      ) : (
                        <button type="button" className="secondary small" onClick={() => setListed(p, true)}>
                          Relist
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'products' && products && !products.length && (
        <Empty icon={<StoreIcon size={22} />} title="No products found" />
      )}

      {tab === 'machines' && !equipment && !equipError && <div className="skeleton" style={{ height: 220 }} />}

      {tab === 'machines' && equipment?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Machine</th>
                <th>Condition</th>
                <th>Workshop</th>
                <th>Owner</th>
                <th>Rate</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {equipment.map((e) => (
                <tr key={e.eid}>
                  <td className="machine-name-cell">
                    <div className="table-entity-cell">
                      <EntityImage
                        src={e.image_url}
                        alt={e.model}
                        fallbackName={e.type_name || e.model}
                        variant="thumbnail"
                        aspectClass="aspect-square"
                      />
                      <div className="table-entity-text">
                        <strong>{e.model}</strong>
                        <br />
                        <small className="muted">{e.type_name}</small>
                      </div>
                    </div>
                  </td>
                  <td className="machine-condition-cell">
                    <div className="pill-group">
                      {e.condition && <span className="pill-neutral">{e.condition}</span>}
                      {e.operational_status && (
                        <span className="pill-subtle">{e.operational_status.replaceAll('_', ' ')}</span>
                      )}
                      {!e.condition && !e.operational_status && <span className="muted">—</span>}
                    </div>
                  </td>
                  <td>{e.wname}, {e.city}</td>
                  <td>{e.owner_name}</td>
                  <td><PriceTag value={e.renting_price_per_hour} unit="/ hr" size="sm" /></td>
                  <td>
                    <span className={`badge ${e.status}`}>
                      {e.status === 'listed' ? 'listed' : e.admin_unlisted ? 'Unlisted by Admin' : 'Unlisted by owner'}
                    </span>
                  </td>
                  <td className="actions">
                    <div className="row-actions">
                      {e.status === 'listed' ? (
                        <button type="button" className="danger-outline small" onClick={() => setStatus(e, 'removed')}>
                          Unlist
                        </button>
                      ) : (
                        <button type="button" className="secondary small" onClick={() => setStatus(e, 'listed')}>
                          Relist
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'machines' && equipment && !equipment.length && (
        <Empty icon={<StoreIcon size={22} />} title="No machines found" />
      )}
    </section>
  );
}
