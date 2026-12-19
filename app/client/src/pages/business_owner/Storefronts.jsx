import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import EntityImage from '../../components/EntityImage.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, EditIcon, PlusIcon, TrashIcon } from '../../components/Icons.jsx';
import ImageUploadField from '../../components/ImageUploadField.jsx';
import { Modal, PageHead } from '../../components/Page.jsx';
import Stars from '../../components/Stars.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, useLoad } from '../../util.js';

export default function Storefronts() {
  useTitle('My brands');
  const [stores, load, error] = useLoad('/bo/storefronts');
  const [catalogBrands, setCatalogBrands] = useState([]);
  const [editing, setEditing] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const openModal = (item) => {
    setEditing(item);
    setImageUrl(item?.image_url ?? null);
    setUploading(false);
  };

  const loadRatings = () => {
    api.get('/catalog/brands')
      .then((res) => setCatalogBrands(Array.isArray(res) ? res : []))
      .catch(() => {});
  };

  useEffect(() => {
    loadRatings();
  }, []);

  useRefreshOnFocus(() => {
    load();
    loadRatings();
  });

  const ratingByStore = useMemo(() => {
    const map = new Map();
    for (const b of catalogBrands) {
      map.set(Number(b.store_id), { avg_rating: b.avg_rating, reviews: b.reviews });
    }
    return map;
  }, [catalogBrands]);

  const save = async (v) => {
    const desc = v.description?.trim();
    const body = {
      brand_name: v.brand_name.trim(),
      image_url: imageUrl ?? null,
      ...(desc ? { description: desc } : {}),
    };
    const isEdit = Boolean(editing.store_id);
    if (isEdit) await api.put(`/bo/storefronts/${editing.store_id}`, body);
    else await api.post('/bo/storefronts', body);
    toast.success(isEdit ? 'Brand updated' : 'Brand created');
    setEditing(null);
    load();
    loadRatings();
  };

  const onlyOne = (stores?.length ?? 0) <= 1;

  return (
    <section>
      <PageHead title="My brands">
        <button type="button" onClick={() => openModal({})}>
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
          <Form submitLabel="Save" submitDisabled={uploading} onSubmit={save}>
            <ImageUploadField
              label="Brand logo (optional)"
              value={imageUrl}
              onChange={setImageUrl}
              onUploadingChange={setUploading}
              fallbackName={editing.brand_name || 'Brand'}
              variant="logo"
              aspectClass="aspect-square"
            />
            <Field label="Brand name" name="brand_name" required defaultValue={editing.brand_name} />
            <Field label="Description (optional)" name="description" textarea defaultValue={editing.description ?? ''} />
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
        {stores?.map((s) => {
          const r = ratingByStore.get(Number(s.store_id));
          return (
            <article key={s.store_id} className="owner-card">
              <EntityImage
                src={s.image_url}
                alt={s.brand_name}
                fallbackName={s.brand_name}
                variant="logo"
                aspectClass="aspect-square"
                fit="cover"
                badge="Storefront"
              />
              <div>
                <h3 style={{ margin: '0 0 0.25rem' }}>{s.brand_name}</h3>
                {s.description && <p className="muted caption" style={{ margin: '0 0 0.45rem' }}>{s.description}</p>}
                <Stars rating={r?.avg_rating ?? s.avg_rating ?? null} count={r?.reviews ?? s.reviews} />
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
                <div className="row-actions">
                  <button type="button" className="secondary small" onClick={() => openModal(s)}>
                    <EditIcon size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="danger-outline small"
                    disabled={onlyOne}
                    onClick={() => setConfirmDelete(s)}
                  >
                    <TrashIcon size={14} /> Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {stores && (
          <button type="button" className="add-dashed-card" onClick={() => openModal({})}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <PlusIcon size={18} /> Add a brand
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
