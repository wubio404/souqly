import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { Modal, PageHead, Thumb } from '../../components/Page.jsx';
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
      <PageHead title="My brands" sub="Each brand is a storefront buyers can shop from.">
        <button onClick={() => setEditing({})}>+ Add a brand</button>
      </PageHead>
      {error && <p className="error">{error}</p>}
      {editing && (
        <Modal title={editing.store_id ? `Edit ${editing.brand_name}` : 'New brand'} onClose={() => setEditing(null)}>
          <Form submitLabel="Save" onSubmit={save}>
            <Field label="Brand name" name="brand_name" required defaultValue={editing.brand_name} />
            <Field label="Description" name="description" textarea defaultValue={editing.description ?? ''} />
          </Form>
        </Modal>
      )}
      <div className="grid">
        {stores?.map((s) => (
          <div key={s.store_id} className="tile">
            <Thumb name={s.brand_name} />
            <div className="body">
              <h3>{s.brand_name}</h3>
              <p className="muted">{s.description}</p>
              <div className="stats">
                <div className="stat"><strong>{s.available_products}</strong><span>in stock</span></div>
                <div className="stat"><strong>{s.out_of_stock_products}</strong><span>sold out</span></div>
                <div className="stat"><strong>{s.total_orders}</strong><span>orders</span></div>
              </div>
            </div>
            <div className="foot actions">
              <Link to={`/bo/brands/${s.store_id}`} className="button small">Products</Link>
              <button className="ghost small" onClick={() => setEditing(s)}>Edit</button>
              <button className="link danger" onClick={() => remove(s)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
