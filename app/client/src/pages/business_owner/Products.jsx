import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../../api.js';
import EntityImage from '../../components/EntityImage.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ArrowLeftIcon, PlusIcon } from '../../components/Icons.jsx';
import ImageUploadField from '../../components/ImageUploadField.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import Stars from '../../components/Stars.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, day, num, useLoad } from '../../util.js';

export default function Products() {
  const { id } = useParams();
  const [data, load, error] = useLoad(`/bo/storefronts/${id}/products`);
  const [categories, loadCategories] = useLoad('/catalog/product-types');
  useRefreshOnFocus(load);
  const [editing, setEditing] = useState(null);
  const [catType, setCatType] = useState('');
  const [catError, setCatError] = useState('');
  const [imageUrl, setImageUrl] = useState(null);
  const [uploading, setUploading] = useState(false);

  useTitle(data?.brand_name ? `${data.brand_name} products` : 'Products');

  const categoryOptions = useMemo(() => {
    const list = Array.isArray(categories) ? [...categories] : [];
    const current = editing?.type?.trim();
    if (current && !list.includes(current)) list.push(current);
    return list;
  }, [categories, editing]);

  const openModal = (item) => {
    setEditing(item);
    setCatType(item.type ?? '');
    setCatError('');
    setImageUrl(item?.image_url ?? null);
    setUploading(false);
  };

  const save = async (v) => {
    const cleanType = catType.trim();
    setCatError('');
    const cleanDesc = v.description?.trim();
    const weightVal = num(v.weight);
    const isEdit = Boolean(editing.pid);

    await api.put('/bo/products', {
      ...(isEdit ? { pid: Number(editing.pid) } : {}),
      store_id: Number(id),
      pname: v.pname.trim(),
      ...(cleanType ? { type: cleanType } : {}),
      price: Number(v.price),
      stock_qty: Number(v.stock_qty),
      image_url: imageUrl ?? null,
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
          <Form submitLabel="Save" submitDisabled={uploading} onSubmit={save}>
            <ImageUploadField
              label="Product photo (optional)"
              value={imageUrl}
              onChange={setImageUrl}
              onUploadingChange={setUploading}
              fallbackName={editing.pname || 'Product'}
              variant="card"
              aspectClass="aspect-[4/3]"
            />
            <Field label="Name" name="pname" required defaultValue={editing.pname} />

            <div className="field">
              <span className="field-label">Category (optional)</span>
              {!categories && editing && !editing.type ? (
                <div className="skeleton" style={{ height: 36, width: '60%' }} />
              ) : categoryOptions.length > 0 ? (
                <div className="cat-pill-group" role="radiogroup" aria-label="Product category">
                  {categoryOptions.map((c) => {
                    const selected = catType === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`cat-pill ${selected ? 'selected' : ''}`}
                        onClick={() => {
                          setCatType(selected ? '' : c);
                          setCatError('');
                        }}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="muted caption" style={{ margin: 0 }}>No categories available.</p>
              )}
              {catError && <span className="field-error" role="alert">{catError}</span>}
            </div>

            <div className="row">
              <Field label="Price (EGP)" name="price" type="number" step="0.01" min="0.01" required defaultValue={editing.price} />
              <Field label="In stock" name="stock_qty" type="number" min="0" required defaultValue={editing.stock_qty ?? 0} />
            </div>
            <Field label="Weight (kg, optional)" name="weight" type="number" step="0.001" min="0.001" defaultValue={editing.weight ?? ''} />
            <Field label="Description (optional)" name="description" textarea defaultValue={editing.description ?? ''} />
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
                        {p.description && <><br /><small>{p.description}</small></>}
                      </div>
                    </div>
                  </td>
                  <td>{p.type || '—'}</td>
                  <td><PriceTag value={p.price} size="sm" /></td>
                  <td>
                    <span className={`badge ${p.stock_qty <= 0 ? 'removed' : p.stock_qty <= 5 ? 'pending' : 'available'}`}>
                      {p.stock_qty <= 0 ? 'Out of stock' : p.stock_qty <= 5 ? `Low stock: ${p.stock_qty}` : `${p.stock_qty} in stock`}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${p.is_listed ? 'listed' : 'removed'}`}>
                      {p.is_listed ? 'listed' : p.admin_unlisted ? 'Unlisted by Admin' : 'unlisted'}
                    </span>
                  </td>
                  <td className="actions">
                    <div className="row-actions">
                      <button type="button" className="link" onClick={() => openModal(p)}>Edit</button>
                      {p.is_listed ? (
                        <button type="button" className="link danger" onClick={() => setListed(p, false)}>Unlist</button>
                      ) : p.admin_unlisted ? (
                        <span className="muted caption">Admin locked</span>
                      ) : (
                        <button type="button" className="link" onClick={() => setListed(p, true)}>List again</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!data.products.length && <Empty title="No products yet" />}

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.2rem' }}>
          Customer reviews ({data.reviews?.length || 0})
        </h2>
        {data.reviews?.length > 0 ? (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {data.reviews.map((r) => (
              <div key={r.review_id} className="review-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <strong>{r.reviewer_name}</strong>
                  <span className="muted caption mono">{day(r.created_at)}</span>
                </div>
                {r.ordered_items?.length > 0 && (
                  <div className="muted caption" style={{ marginTop: '0.15rem' }}>
                    Ordered: {r.ordered_items.join(', ')}
                  </div>
                )}
                <div style={{ marginTop: '0.25rem' }}>
                  <Stars rating={r.rating} />
                </div>
                <p className="caption" style={{ margin: '0.35rem 0 0' }}>
                  {r.comment || 'No written comment.'}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted caption" style={{ margin: 0 }}>No reviews yet.</p>
        )}
      </div>
    </section>
  );
}
