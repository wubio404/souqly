import { useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import EntityImage from '../../components/EntityImage.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, EditIcon, PlusIcon, TrashIcon } from '../../components/Icons.jsx';
import ImageUploadField from '../../components/ImageUploadField.jsx';
import { Modal, PageHead } from '../../components/Page.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { useLoad } from '../../util.js';

const inUseHint = 'Machines or requests use this. Rename it instead.';

export default function Catalog() {
  useTitle('Machine types & jobs');
  const [tab, setTab] = useState('types');
  const [types, loadTypes, typesError] = useLoad('/admin/equipment-types');
  const [caps, loadCaps, capsError] = useLoad('/admin/capabilities');
  const [editing, setEditing] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const isTypes = tab === 'types';
  const error = deleteError || (isTypes ? typesError : capsError);

  const open = (item) => {
    setEditing(item);
    setImageUrl(item.default_image_url ?? null);
    setUploading(false);
  };

  const save = async (v) => {
    if (isTypes) {
      const body = { type_name: v.type_name.trim(), default_image_url: imageUrl ?? null };
      if (editing.type_id) await api.put(`/admin/equipment-types/${editing.type_id}`, body);
      else await api.post('/admin/equipment-types', body);
      loadTypes();
    } else {
      const body = { operation: v.operation.trim(), material: v.material.trim() };
      if (editing.capability_id) await api.put(`/admin/capabilities/${editing.capability_id}`, body);
      else await api.post('/admin/capabilities', body);
      loadCaps();
    }
    toast.success('Saved');
    setEditing(null);
  };

  const remove = async (item) => {
    setDeleteError('');
    try {
      if (isTypes) {
        await api.del(`/admin/equipment-types/${item.type_id}`);
        loadTypes();
        toast.success(`${item.type_name} deleted`);
      } else {
        await api.del(`/admin/capabilities/${item.capability_id}`);
        loadCaps();
        toast.success(`${item.operation} · ${item.material} deleted`);
      }
    } catch (err) {
      const msg = err.message || 'Action failed';
      setDeleteError(msg);
      toast.error(msg);
    }
  };

  const rows = isTypes ? types : caps;
  const nameOf = (r) => (isTypes ? r.type_name : `${r.operation} · ${r.material}`);
  const keyOf = (r) => (isTypes ? r.type_id : r.capability_id);

  return (
    <section>
      <PageHead title="Machine types & jobs" sub="The lists workshops pick from when they add machines, and business owners pick from in requests.">
        <button type="button" onClick={() => open({})}>
          <PlusIcon size={16} /> {isTypes ? 'Add machine type' : 'Add job'}
        </button>
      </PageHead>

      <div className="tabs">
        <button type="button" className={isTypes ? 'on' : ''} onClick={() => { setTab('types'); setDeleteError(''); }}>
          Machine types ({types?.length ?? 0})
        </button>
        <button type="button" className={!isTypes ? 'on' : ''} onClick={() => { setTab('jobs'); setDeleteError(''); }}>
          Jobs ({caps?.length ?? 0})
        </button>
      </div>

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!rows && !error && <div className="skeleton" style={{ height: 220 }} />}

      {rows && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{isTypes ? 'Machine type' : 'Job'}</th>
                {!isTypes && <th>Material</th>}
                <th>Machines</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={keyOf(r)}>
                  <td>
                    {isTypes ? (
                      <div className="table-entity-cell">
                        <EntityImage src={r.default_image_url} alt={r.type_name} fallbackName={r.type_name} variant="thumbnail" aspectClass="aspect-square" />
                        <strong>{r.type_name}</strong>
                      </div>
                    ) : (
                      <strong>{r.operation}</strong>
                    )}
                  </td>
                  {!isTypes && <td>{r.material}</td>}
                  <td>{r.machines}</td>
                  <td className="actions">
                    <div className="row-actions">
                      <button type="button" className="secondary small" onClick={() => open(r)}>
                        <EditIcon size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="danger-outline small"
                        disabled={r.uses > 0}
                        title={r.uses > 0 ? inUseHint : undefined}
                        onClick={() => setDeleting(r)}
                      >
                        <TrashIcon size={14} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <Modal
          title={keyOf(editing) ? `Edit ${nameOf(editing)}` : isTypes ? 'New machine type' : 'New job'}
          onClose={() => setEditing(null)}
        >
          <Form submitLabel="Save" submitDisabled={uploading} onSubmit={save}>
            {isTypes ? (
              <>
                <Field label="Machine type" name="type_name" required maxLength={60} defaultValue={editing.type_name} placeholder="e.g. Laser Cutter" />
                <ImageUploadField
                  label="Default photo (optional)"
                  value={imageUrl}
                  onChange={setImageUrl}
                  onUploadingChange={setUploading}
                  fallbackName={editing.type_name || 'Machine'}
                  variant="card"
                  aspectClass="aspect-[4/3]"
                  helperText="Shown for machines of this type that have no photo."
                />
              </>
            ) : (
              <div className="row">
                <Field label="Job" name="operation" required maxLength={60} defaultValue={editing.operation} placeholder="e.g. Laser Cutting" />
                <Field label="Material" name="material" required maxLength={60} defaultValue={editing.material} placeholder="e.g. Acrylic" />
              </div>
            )}
          </Form>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete"
          message={`Delete “${nameOf(deleting)}”?`}
          confirmLabel="Delete"
          onConfirm={() => remove(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </section>
  );
}
