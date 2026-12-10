import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ArrowLeftIcon, PlusIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import Placeholder from '../../components/Placeholder.jsx';
import useTitle from '../../useTitle.js';
import { act, money, num, useLoad } from '../../util.js';

export default function Products() {
  const { id } = useParams();
  const [data, load, error] = useLoad(`/bo/storefronts/${id}/products`);
  const [editing, setEditing] = useState(null);

  useTitle(data?.brand_name ? `${data.brand_name} products` : 'Products');

  const save = async (v) => {
    await api.put('/bo/products', {
      pid: editing.pid,
      store_id: Number(id),
      pname: v.pname,
      type: v.type || undefined,
      weight: num(v.weight),
      description: v.description || undefined,
      price: Number(v.price),
      stock_qty: Number(v.stock_qty),
    });
    setEditing(null);
    load();
  };

  const setListed = (p, is_listed) => act(() => api.patch(`/bo/products/${p.pid}`, { is_listed }), load);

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
      <PageHead title={data.brand_name} sub="Products, prices and stock.">
        <div className="actions">
          <Link to={`/brands/${id}`} className="button secondary">
            View as buyer
          </Link>
          <button onClick={() => setEditing({})}>
            <PlusIcon size={16} /> Add a product
          </button>
        </div>
      </PageHead>

      {editing && (
        <Modal title={editing.pid ? `Edit ${editing.pname}` : 'New product'} onClose={() => setEditing(null)}>
          <Form submitLabel="Save" onSubmit={save}>
            <Field label="Name" name="pname" required defaultValue={editing.pname} />
            <div className="row">
              <Field label="Category" name="type" defaultValue={editing.type ?? ''} />
              <Field label="Weight (kg)" name="weight" type="number" step="0.001" min="0" defaultValue={editing.weight ?? ''} />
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
                    <button type="button" className="link" onClick={() => setEditing(p)}>Edit</button>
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
      {!data.products.length && <Empty title="No products yet">Add your first product to start selling.</Empty>}
    </section>
  );
}
