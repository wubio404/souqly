import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../../api.js';
import CapabilitySelector from '../../components/CapabilitySelector.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import EntityImage from '../../components/EntityImage.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ArrowLeftIcon, EditIcon, GearIcon, PlusIcon, TrashIcon } from '../../components/Icons.jsx';
import ImageUploadField from '../../components/ImageUploadField.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, useLoad } from '../../util.js';

const conditions = [['new', 'New'], ['good', 'Good'], ['fair', 'Fair']];
const opStatuses = [['operational', 'Working'], ['maintenance', 'In maintenance'], ['out_of_service', 'Out of service']];
const opLabel = Object.fromEntries(opStatuses);
const opBadge = { operational: 'active', maintenance: 'pending', out_of_service: 'cancelled' };

function Jobs({ e, caps, reload }) {
  const path = (id) => `/wo/equipment/${e.eid}/capabilities/${id}`;
  const [capId, setCapId] = useState('');
  const [selectedOp, setSelectedOp] = useState('');

  const add = async (v, form) => {
    await api.put(path(v.capability_id), { units_per_hour: Number(v.units_per_hour) });
    toast.success('Job saved');
    form.reset();
    setCapId('');
    setSelectedOp('');
    reload();
  };

  return (
    <div className="detail">
      {e.capabilities.length > 0 ? (
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          {e.capabilities.map((c) => (
            <div
              key={c.capability_id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.6rem 0.85rem',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <span>
                <strong>{c.operation}</strong> · {c.material}{' '}
                <span className="muted caption mono">({c.units_per_hour} / hr)</span>
              </span>
              <button
                type="button"
                className="danger-outline small"
                onClick={() => act(() => api.del(path(c.capability_id)), reload, 'Job removed')}
              >
                <TrashIcon size={13} /> Remove
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted caption">No jobs yet.</p>
      )}
      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
        <Form submitLabel="Add job" submitDisabled={!caps?.length} onSubmit={add}>
          {!caps && <p className="muted caption" style={{ margin: 0 }}>Loading available jobs…</p>}
          {caps && !caps.length && (
            <p className="field-error" style={{ margin: 0 }}>No jobs are available yet. Ask an admin to add jobs.</p>
          )}
          <CapabilitySelector
            capabilities={caps}
            capabilityId={capId}
            operation={selectedOp}
            onOperationChange={setSelectedOp}
            onChange={setCapId}
            required
          />
          <Field label="Units per hour" name="units_per_hour" type="number" min="0.01" step="0.01" required />
        </Form>
      </div>
    </div>
  );
}

export default function Equipment() {
  const { id } = useParams();
  const [all, load, error] = useLoad('/wo/equipment');
  useRefreshOnFocus(load);
  const [workshops] = useLoad('/wo/workshops');
  const workshop = workshops?.find((w) => String(w.workshop_id) === id);
  const list = all?.filter((e) => String(e.workshop_id) === id);
  useTitle(workshop ? `${workshop.wname} machines` : 'Machines');
  const [types] = useLoad('/catalog/equipment-types');
  const [caps] = useLoad('/catalog/capabilities');
  const [editing, setEditing] = useState(null);
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [imageUrl, setImageUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [jobsFor, setJobsFor] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(null);

  const openModal = (item) => {
    setEditing(item);
    setSelectedTypeId(item?.type_id ?? types?.[0]?.type_id ?? '');
    // Preserve only the equipment's custom override; never prefill the type default as custom image_url.
    setImageUrl(item?.custom_image_url ?? null);
    setUploading(false);
  };

  const selectedTypeDefault =
    types?.find((t) => Number(t.type_id) === Number(selectedTypeId || editing?.type_id))?.default_image_url ??
    editing?.default_image_url ??
    null;

  const save = async (v) => {
    const desc = v.description?.trim();
    const body = {
      workshop_id: Number(v.workshop_id),
      type_id: Number(v.type_id),
      model: v.model.trim(),
      condition: v.condition,
      operational_status: v.operational_status,
      renting_price_per_hour: Number(v.renting_price_per_hour),
      minimum_time_slot: Number(v.minimum_time_slot),
      image_url: imageUrl ?? null,
      ...(desc ? { description: desc } : {}),
    };
    const isEdit = Boolean(editing.eid);
    if (isEdit) await api.put(`/wo/equipment/${editing.eid}`, body);
    else await api.post('/wo/equipment', body);
    toast.success(isEdit ? 'Machine updated' : 'Machine added');
    setEditing(null);
    load();
  };

  const setListingStatus = (e, status) =>
    act(
      () => api.patch(`/wo/equipment/${e.eid}`, { status }),
      load,
      status === 'listed' ? 'Machine listed' : 'Machine unlisted',
    );

  const jobsMachine = list?.find((e) => e.eid === jobsFor);

  if (workshops && !workshop) {
    return (
      <section>
        <Link to="/wo/workshops" className="back">
          <ArrowLeftIcon size={15} /> My workshops
        </Link>
        <Empty title="Workshop not found" />
      </section>
    );
  }

  return (
    <section>
      <Link to="/wo/workshops" className="back">
        <ArrowLeftIcon size={15} /> My workshops
      </Link>
      <PageHead title={workshop ? workshop.wname : 'Machines'} sub="Machines in this workshop">
        <button type="button" onClick={() => openModal({})}>
          <PlusIcon size={16} /> Add a machine
        </button>
      </PageHead>

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!list && !error && <div className="skeleton" style={{ height: 220 }} />}

      {editing && (
        <Modal title={editing.eid ? `Edit ${editing.model}` : 'New machine'} onClose={() => setEditing(null)}>
          <Form submitLabel="Save" submitDisabled={uploading || !workshops?.length || !types?.length} onSubmit={save}>
            {(!workshops || !types) && (
              <p className="muted caption" style={{ margin: 0 }}>Loading workshops and machine types…</p>
            )}
            {workshops && !workshops.length && (
              <p className="field-error" style={{ margin: 0 }}>Add a workshop before listing a machine.</p>
            )}
            {types && !types.length && (
              <p className="field-error" style={{ margin: 0 }}>No machine types are available yet.</p>
            )}
            <ImageUploadField
              label="Machine photo (optional)"
              value={imageUrl}
              onChange={setImageUrl}
              onUploadingChange={setUploading}
              fallbackUrl={selectedTypeDefault}
              fallbackName={editing.model || editing.type_name || 'Machine'}
              helperText="Uses the default equipment photo if left empty."
              variant="card"
              aspectClass="aspect-[4/3]"
            />
            <div className="row">
              <Field
                label="Workshop"
                name="workshop_id"
                required
                defaultValue={editing.workshop_id ?? workshop?.workshop_id ?? ''}
                options={
                  workshops?.length
                    ? workshops.map((w) => [w.workshop_id, w.wname])
                    : [['', !workshops ? 'Loading workshops…' : 'No workshops available']]
                }
              />
              <Field
                label="Machine type"
                name="type_id"
                required
                defaultValue={editing.type_id ?? types?.[0]?.type_id ?? ''}
                onChange={(ev) => setSelectedTypeId(ev.target.value)}
                options={
                  types?.length
                    ? types.map((t) => [t.type_id, t.type_name])
                    : [['', !types ? 'Loading types…' : 'No machine types available']]
                }
              />
            </div>
            <Field label="Model" name="model" required defaultValue={editing.model} />
            <Field label="Description (optional)" name="description" textarea defaultValue={editing.description ?? ''} />
            <div className="row">
              <Field label="Condition" name="condition" defaultValue={editing.condition ?? 'good'} options={conditions} />
              <Field label="Status" name="operational_status" defaultValue={editing.operational_status ?? 'operational'} options={opStatuses} />
            </div>
            <div className="row">
              <Field label="Price per hour (EGP)" name="renting_price_per_hour" type="number" min="0.01" step="0.01" required defaultValue={editing.renting_price_per_hour} />
              <Field label="Minimum booking (minutes)" name="minimum_time_slot" type="number" min="1" required defaultValue={editing.minimum_time_slot ?? 60} />
            </div>
          </Form>
        </Modal>
      )}

      {jobsMachine && (
        <Modal title={`Jobs ${jobsMachine.model} can do`} onClose={() => setJobsFor(null)}>
          <Jobs e={jobsMachine} caps={caps} reload={load} />
        </Modal>
      )}

      {confirmRemove && (
        <ConfirmDialog
          title="Unlist machine"
          message={`Unlist ${confirmRemove.model} from the marketplace? Pending offers will be withdrawn.`}
          confirmLabel="Unlist"
          onConfirm={() => act(() => api.patch(`/wo/equipment/${confirmRemove.eid}`, { status: 'removed' }), load, 'Machine unlisted')}
          onClose={() => setConfirmRemove(null)}
        />
      )}

      {list?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Machine</th>
                <th>Rate</th>
                <th>Status</th>
                <th>Rating</th>
                <th>Jobs</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.eid}>
                  <td className="machine-name-cell">
                    <div className="table-entity-cell">
                      <EntityImage
                        src={e.image_url}
                        alt={e.model}
                        fallbackName={e.type_name || e.model}
                        variant="thumbnail"
                        aspectClass="aspect-square"
                      />
                      <div className="table-entity-text">
                        <strong>{e.model}</strong>
                        <br />
                        <small className="muted">{e.type_name} · {e.condition}</small>
                      </div>
                    </div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <PriceTag value={e.renting_price_per_hour} unit="/ hr" size="sm" />
                    <br />
                    <small className="mono">min {e.minimum_time_slot} min</small>
                  </td>
                  <td>
                    <div className="pill-group">
                      <span className={`badge ${opBadge[e.operational_status]}`}>{opLabel[e.operational_status]}</span>
                      <span className={`badge ${e.status === 'listed' ? 'listed' : 'removed'}`}>
                        {e.status === 'listed' ? 'listed' : e.admin_unlisted ? 'Unlisted by Admin' : 'unlisted'}
                      </span>
                    </div>
                  </td>
                  <td className="num-cell">{e.avg_rating != null ? Number(e.avg_rating).toFixed(1) : '—'}</td>
                  <td>
                    {e.capabilities.length > 0 ? (
                      <div className="pill-group">
                        {e.capabilities.map((c) => (
                          <span key={c.capability_id} className="pill-neutral">
                            {c.operation} · {c.material}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td className="actions">
                    <div className="row-actions" style={{ flexWrap: 'wrap' }}>
                      {e.status === 'listed' && (
                        <>
                          <button type="button" className="link" onClick={() => setJobsFor(e.eid)}>Jobs</button>
                          <Link to={`/wo/availability?eid=${e.eid}`} className="button link">Availability</Link>
                        </>
                      )}
                      <button type="button" className="link" onClick={() => openModal(e)}>
                        <EditIcon size={13} /> Edit
                      </button>
                      {e.status === 'listed' ? (
                        <button type="button" className="link danger" onClick={() => setConfirmRemove(e)}>
                          Unlist
                        </button>
                      ) : e.admin_unlisted ? (
                        <span className="muted caption">Admin locked</span>
                      ) : (
                        <button type="button" className="link" onClick={() => setListingStatus(e, 'listed')}>
                          List again
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {list && !list.length && (
        <Empty
          icon={<GearIcon size={22} />}
          title="No machines in this workshop yet"
          action={<button type="button" onClick={() => openModal({})}><PlusIcon size={16} /> Add a machine</button>}
        />
      )}
    </section>
  );
}
