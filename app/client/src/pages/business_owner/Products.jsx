import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import { act, money, num, useLoad } from '../../util.js';

export default function Products() {
  const { id } = useParams();
  const [data, load, error] = useLoad(`/bo/storefronts/${id}/products`);
  const [editing, setEditing] = useState(null);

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

  if (error) return <p className="error">{error}</p>;
  if (!data) return null;

  return (
    <section>
      <Link to="/bo/brands" className="back">← My brands</Link>
      <PageHead title={data.brand_name} sub="Products, prices and stock.">
        <button onClick={() => setEditing({})}>+ Add a product</button>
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
        <table>
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th /></tr></thead>
          <tbody>
            {data.products.map((p) => (
              <tr key={p.pid}>
                <td><strong>{p.pname}</strong><br /><small>{p.description}</small></td>
                <td>{p.type}</td>
                <td>{money(p.price)}</td>
                <td>{p.stock_qty}</td>
                <td><span className={`badge ${p.is_listed ? 'listed' : 'removed'}`}>{p.is_listed ? 'listed' : 'unlisted'}</span></td>
                <td className="actions">
                  <button className="link" onClick={() => setEditing(p)}>Edit</button>
                  {p.is_listed
                    ? <button className="link danger" onClick={() => setListed(p, false)}>Unlist</button>
                    : <button className="link" onClick={() => setListed(p, true)}>List again</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!data.products.length && <Empty>No products yet. Add your first one.</Empty>}
    </section>
  );
}
