import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, EditIcon, PlusIcon, TrashIcon } from '../../components/Icons.jsx';
import { Modal, PageHead } from '../../components/Page.jsx';
import Placeholder from '../../components/Placeholder.jsx';
import useTitle from '../../useTitle.js';
import { act, useLoad } from '../../util.js';

export default function Storefronts() {
  useTitle('My brands');
  const [stores, load, error] = useLoad('/bo/storefronts');
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const save = async (v) => {
    if (editing.store_id) await api.put(`/bo/storefronts/${editing.store_id}`, v);
    else await api.post('/bo/storefronts', v);
    setEditing(null);
    load();
  };

  const onlyOne = (stores?.length ?? 0) <= 1;

  return (
    <section>
      <PageHead title="My brands" sub="Each brand is a storefront buyers can shop from.">
        <button onClick={() => setEditing({})}>
          <PlusIcon size={16} /> Add a brand
        </button>
      </PageHead>

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {editing && (
        <Modal title={editing.store_id ? `Edit ${editing.brand_name}` : 'New brand'} onClose={() => setEditing(null)}>
          <Form submitLabel="Save" onSubmit={save}>
            <Field label="Brand name" name="brand_name" required defaultValue={editing.brand_name} />
            <Field label="Description" name="description" textarea defaultValue={editing.description ?? ''} />
          </Form>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete brand"
          message={`Delete the brand “${confirmDelete.brand_name}”?`}
          confirmLabel="Delete"
          onConfirm={() => act(() => api.del(`/bo/storefronts/${confirmDelete.store_id}`), load, 'Brand deleted')}
          onClose={() => setConfirmDelete(null)}
        />
      )}

      <div className="market-grid">
        {stores?.map((s) => (
          <article key={s.store_id} className="owner-card">
            <Placeholder name={s.brand_name} kind="brand" ratio="4/3" label="Storefront" />
            <div>
              <h3 style={{ margin: '0 0 0.25rem' }}>{s.brand_name}</h3>
              <p className="muted caption" style={{ margin: 0 }}>{s.description || 'No description yet.'}</p>
            </div>
            <div className="stat-pills-row">
              <span className="stat-pill"><strong>{s.available_products}</strong> in stock</span>
              <span className="stat-pill"><strong>{s.out_of_stock_products}</strong> sold out</span>
              <span className="stat-pill"><strong>{s.total_orders}</strong> orders</span>
            </div>
            <div className="actions" style={{ marginTop: 'auto', paddingTop: '0.6rem', borderTop: '1px solid var(--border)', justifyContent: 'space-between' }}>
              <Link to={`/bo/brands/${s.store_id}`} className="button small">
                Open products
              </Link>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <button type="button" className="secondary small" onClick={() => setEditing(s)}>
                  <EditIcon size={14} /> Edit
                </button>
                <button
                  type="button"
                  className="danger-outline small"
                  disabled={onlyOne}
                  title={onlyOne ? 'Every brand owner keeps at least one brand.' : 'Delete brand'}
                  onClick={() => setConfirmDelete(s)}
                >
                  <TrashIcon size={14} /> Delete
                </button>
              </div>
            </div>
            {onlyOne && (
              <span className="muted caption">Every brand owner keeps at least one storefront.</span>
            )}
          </article>
        ))}

        {stores && (
          <button type="button" className="add-dashed-card" onClick={() => setEditing({})}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <PlusIcon size={18} /> Add a brand
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
