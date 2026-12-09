import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { act, useLoad } from '../../util.js';

export default function Storefronts() {
  const [stores, load, error] = useLoad('/bo/storefronts');
  const [editing, setEditing] = useState(null);

  const save = async (v) => {
    if (editing.store_id) await api.put(`/bo/storefronts/${editing.store_id}`, v);
    else await api.post('/bo/storefronts', v);
    setEditing(null);
    load();
  };

  const remove = (s) => {
    if (confirm(`Delete the brand “${s.brand_name}”?`)) act(() => api.del(`/bo/storefronts/${s.store_id}`), load);
  };

  return (
    <section>
      <h1>My brands</h1>
      {error && <p className="error">{error}</p>}
      <button onClick={() => setEditing({})}>Add a brand</button>
      {editing && (
        <div className="card narrow" key={editing.store_id ?? 'new'}>
          <h3>{editing.store_id ? `Edit ${editing.brand_name}` : 'New brand'}</h3>
          <Form submitLabel="Save" onSubmit={save}>
            <Field label="Brand name" name="brand_name" required defaultValue={editing.brand_name} />
            <Field label="Description" name="description" textarea defaultValue={editing.description ?? ''} />
          </Form>
          <button className="link" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      )}
      <table>
        <thead><tr><th>Brand</th><th>Listed</th><th>In stock</th><th>Out of stock</th><th>Orders</th><th /></tr></thead>
        <tbody>
          {stores?.map((s) => (
            <tr key={s.store_id}>
              <td><strong>{s.brand_name}</strong><br /><small className="muted">{s.description}</small></td>
              <td>{s.listed_products}</td>
              <td>{s.available_products}</td>
              <td>{s.out_of_stock_products}</td>
              <td>{s.total_orders}</td>
              <td className="actions">
                <Link to={`/bo/brands/${s.store_id}`}>Products</Link>
                <button className="link" onClick={() => setEditing(s)}>Edit</button>
                <button className="link danger" onClick={() => remove(s)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
