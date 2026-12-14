import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ArrowLeftIcon, PlusIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import Placeholder from '../../components/Placeholder.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, money, num, useLoad } from '../../util.js';

export default function Products() {
  const { id } = useParams();
  const [data, load, error] = useLoad(`/bo/storefronts/${id}/products`);
  const [categories, loadCategories] = useLoad('/catalog/product-types');
  useRefreshOnFocus(load);
  const [editing, setEditing] = useState(null);
  const [catType, setCatType] = useState('');

  useTitle(data?.brand_name ? `${data.brand_name} products` : 'Products');

  const openModal = (item) => {
    setEditing(item);
    setCatType(item.type ?? '');
  };

  const save = async (v) => {
    const cleanType = catType.trim();
    const cleanDesc = v.description?.trim();
    const weightVal = num(v.weight);
    const isEdit = Boolean(editing.pid);

    await api.put('/bo/products', {
      ...(isEdit ? { pid: Number(editing.pid) } : {}),
      store_id: Number(id),
      pname: v.pname.trim(),
      price: Number(v.price),
      stock_qty: Number(v.stock_qty),
      ...(cleanType ? { type: cleanType } : {}),
      ...(weightVal != null ? { weight: weightVal } : {}),
      ...(cleanDesc ? { description: cleanDesc } : {}),
    });

    toast.success(isEdit ? 'Product updated' : 'Product added');
    setEditing(null);
    load();
    loadCategories();
  };

  const setListed = (p, is_listed) =>
    act(
      () => api.patch(`/bo/products/${p.pid}`, { is_listed }),
      load,
      is_listed ? 'Product listed' : 'Product unlisted',
    );

  if (error) {
    return (
      <div className="alert-error" role="alert">
        <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>{error}</span>
      </div>
    );
  }
  if (!data) return <div className="skeleton" style={{ height: 220 }} />;

  return (
    <section>
      <Link to="/bo/brands" className="back">
        <ArrowLeftIcon size={15} /> My brands
      </Link>
      <PageHead title={data.brand_name}>
        <div className="actions">
          <Link to={`/brands/${id}`} className="button secondary">
            View as buyer
          </Link>
          <button type="button" onClick={() => openModal({})}>
            <PlusIcon size={16} /> Add a product
          </button>
        </div>
      </PageHead>

      {editing && (
        <Modal title={editing.pid ? `Edit ${editing.pname}` : 'New product'} onClose={() => setEditing(null)}>
          <Form submitLabel="Save" onSubmit={save}>
            <Field label="Name" name="pname" required defaultValue={editing.pname} />
            <div className="row">
              <div className="field">
                <label className="field-label" htmlFor="product-category">Category</label>
                <input
                  id="product-category"
                  name="type"
                  list="bo-product-categories"
                  maxLength={50}
                  value={catType}
                  onChange={(e) => setCatType(e.target.value)}
                  placeholder="Select or type category"
                />
                {categories?.length > 0 && (
                  <>
                    <datalist id="bo-product-categories">
                      {categories.map((c) => <option key={c} value={c} />)}
                    </datalist>
                    <div className="pill-group" style={{ marginTop: '0.25rem' }}>
                      {categories.slice(0, 6).map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={`pill-neutral ${catType === c ? 'active' : ''}`}
                          style={{
                            minHeight: 'auto',
                            padding: '0.2rem 0.55rem',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            borderColor: catType === c ? 'var(--accent)' : undefined,
                            background: catType === c ? 'var(--accent-soft)' : undefined,
                            color: catType === c ? 'var(--accent)' : undefined,
                          }}
                          onClick={() => setCatType(c)}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
              <Field label="Weight (kg)" name="weight" type="number" step="0.001" min="0.001" defaultValue={editing.weight ?? ''} />
            </div>
            <div className="row">
              <Field label="Price (EGP)" name="price" type="number" step="0.01" min="0.01" required defaultValue={editing.price} />
              <Field label="In stock" name="stock_qty" type="number" min="0" required defaultValue={editing.stock_qty ?? 0} />
            </div>
            <Field label="Description" name="description" textarea defaultValue={editing.description ?? ''} />
          </Form>
        </Modal>
      )}

      {data.products.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p.pid}>
                  <td>
                    <div className="table-item-cell">
                      <div className="thumb-44">
                        <Placeholder name={p.type || p.pname} kind="product" ratio="1/1" compact />
                      </div>
                      <div>
                        <strong>{p.pname}</strong>
                        {p.description && <><br /><small>{p.description}</small></>}
                      </div>
                    </div>
                  </td>
                  <td>{p.type || '—'}</td>
                  <td className="mono">{money(p.price)}</td>
                  <td>
                    <span className="mono">{p.stock_qty}</span>{' '}
                    {p.stock_qty <= 5 && p.stock_qty > 0 && <span className="badge pending">Low</span>}
                  </td>
                  <td>
                    <span className={`badge ${p.is_listed ? 'listed' : 'removed'}`}>
                      {p.is_listed ? 'listed' : 'unlisted'}
                    </span>
                  </td>
                  <td className="actions">
                    <button type="button" className="link" onClick={() => openModal(p)}>Edit</button>
                    {p.is_listed
                      ? <button type="button" className="link danger" onClick={() => setListed(p, false)}>Unlist</button>
                      : <button type="button" className="link" onClick={() => setListed(p, true)}>List again</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!data.products.length && <Empty title="No products yet" />}
    </section>
  );
}
