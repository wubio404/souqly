import { useState } from 'react';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import EntityImage from '../../components/EntityImage.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ClockIcon, EditIcon, MapPinIcon, PlusIcon, TrashIcon } from '../../components/Icons.jsx';
import ImageUploadField from '../../components/ImageUploadField.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import Stars from '../../components/Stars.jsx';
import WorkingDaysPicker from '../../components/WorkingDaysPicker.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, hm, useLoad } from '../../util.js';

export default function Workshops() {
  useTitle('My workshops');
  const [workshops, load, error] = useLoad('/wo/workshops');
  useRefreshOnFocus(load);
  const [editing, setEditing] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [workingDays, setWorkingDays] = useState('Sun-Thu');
  const [daysError, setDaysError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const openModal = (item) => {
    setEditing(item);
    setImageUrl(item?.image_url ?? null);
    setWorkingDays(item?.working_days ?? 'Sun-Thu');
    setDaysError('');
    setUploading(false);
  };

  const save = async (v) => {
    const cleanDays = workingDays.trim();
    if (!cleanDays) {
      setDaysError('Select at least one working day.');
      return;
    }
    setDaysError('');
    const isEdit = Boolean(editing.workshop_id);
    const open = v.open_time ? v.open_time.slice(0, 5) : undefined;
    const close = v.close_time ? v.close_time.slice(0, 5) : undefined;
    const body = {
      wname: v.wname.trim(),
      street: v.street.trim(),
      city: v.city.trim(),
      governorate: v.governorate.trim(),
      image_url: imageUrl ?? null,
      ...(open ? { open_time: open } : {}),
      ...(close ? { close_time: close } : {}),
      working_days: cleanDays,
    };
    if (isEdit) await api.put(`/wo/workshops/${editing.workshop_id}`, body);
    else await api.post('/wo/workshops', body);
    toast.success(isEdit ? 'Workshop updated' : 'Workshop added');
    setEditing(null);
    load();
  };

  const onlyOne = (workshops?.length ?? 0) <= 1;

  return (
    <section>
      <PageHead title="My workshops">
        <button type="button" onClick={() => openModal({})}>
          <PlusIcon size={16} /> Add a workshop
        </button>
      </PageHead>

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!workshops && !error && (
        <div className="grid wide">
          <div className="skeleton" style={{ height: 220 }} />
          <div className="skeleton" style={{ height: 220 }} />
        </div>
      )}

      {editing && (
        <Modal title={editing.workshop_id ? `Edit ${editing.wname}` : 'New workshop'} onClose={() => setEditing(null)}>
          <Form submitLabel="Save" submitDisabled={uploading} onSubmit={save}>
            <ImageUploadField
              label="Workshop logo (optional)"
              value={imageUrl}
              onChange={setImageUrl}
              onUploadingChange={setUploading}
              fallbackName={editing.wname || 'Workshop'}
              variant="logo"
              aspectClass="aspect-square"
            />
            <Field label="Workshop name" name="wname" required defaultValue={editing.wname} />
            <Field label="Street" name="street" required defaultValue={editing.street} />
            <div className="row">
              <Field label="City" name="city" required defaultValue={editing.city} />
              <Field label="Governorate" name="governorate" required defaultValue={editing.governorate} />
            </div>
            <div className="row">
              <Field label="Opens at" name="open_time" type="time" required defaultValue={hm(editing.open_time) || '09:00'} />
              <Field label="Closes at" name="close_time" type="time" required defaultValue={hm(editing.close_time) || '17:00'} />
            </div>
            <WorkingDaysPicker
              value={workingDays}
              name="working_days"
              error={daysError}
              onChange={(next) => {
                setWorkingDays(next);
                setDaysError('');
              }}
            />
          </Form>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete workshop"
          message={`Delete the workshop “${confirmDelete.wname}”?`}
          confirmLabel="Delete"
          onConfirm={() => act(() => api.del(`/wo/workshops/${confirmDelete.workshop_id}`), load, 'Workshop deleted')}
          onClose={() => setConfirmDelete(null)}
        />
      )}

      {workshops?.length > 0 && (
        <div className="grid wide">
          {workshops.map((w) => {
            const rating = w.avg_rating ?? w.rating;
            return (
              <article key={w.workshop_id} className="owner-card workshop">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0, flex: 1 }}>
                    <EntityImage
                      src={w.image_url}
                      alt={w.wname}
                      fallbackName={w.wname}
                      variant="logo"
                      aspectClass="aspect-square"
                      className="workshop-card-logo"
                    />
                    <div className="min-w-0">
                      <h3 style={{ margin: '0 0 0.3rem', fontSize: '1.12rem' }}>{w.wname}</h3>
                      <p className="muted caption" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                        <MapPinIcon size={14} />
                        <span>{w.street}, {w.city}, {w.governorate}</span>
                      </p>
                    </div>
                  </div>
                  {rating !== undefined && <Stars rating={rating} />}
                </div>

                <div className="muted caption" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ClockIcon size={14} />
                  <span>{w.working_days}</span>
                  <span>·</span>
                  <span className="mono">{hm(w.open_time)}–{hm(w.close_time)}</span>
                </div>

                <div className="stat-pills-row">
                  <span className="stat-pill"><strong>{w.total_equipment}</strong> machines</span>
                  <span className="stat-pill"><strong>{w.available_equipment}</strong> working</span>
                  <span className="stat-pill"><strong>{w.rented_equipment}</strong> rented</span>
                  <span className="stat-pill"><strong>{w.in_maintenance_equipment}</strong> maintenance</span>
                  <span className="stat-pill"><strong>{w.completed_bookings}</strong> bookings</span>
                  <span className="stat-pill"><strong>{w.pending_requests}</strong> waiting</span>
                </div>

                <div className="actions" style={{ marginTop: 'auto', paddingTop: '0.7rem', borderTop: '1px solid var(--border)', justifyContent: 'space-between' }}>
                  <button type="button" className="secondary small" onClick={() => openModal(w)}>
                    <EditIcon size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="danger-outline small"
                    disabled={onlyOne}
                    onClick={() => setConfirmDelete(w)}
                  >
                    <TrashIcon size={14} /> Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {workshops && !workshops.length && (
        <Empty
          title="No workshops yet"
          action={<button type="button" onClick={() => openModal({})}><PlusIcon size={16} /> Add a workshop</button>}
        />
      )}
    </section>
  );
}
