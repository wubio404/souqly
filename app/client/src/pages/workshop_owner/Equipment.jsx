import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import { act, money, stars, useLoad } from '../../util.js';

const conditions = [['new', 'New'], ['good', 'Good'], ['fair', 'Fair']];
const opStatuses = [['operational', 'Working'], ['maintenance', 'In maintenance'], ['out_of_service', 'Out of service']];
const opLabel = Object.fromEntries(opStatuses);
const opBadge = { operational: 'active', maintenance: 'pending', out_of_service: 'cancelled' };

function Jobs({ e, caps, reload }) {
  const path = (id) => `/wo/equipment/${e.eid}/capabilities/${id}`;

  const add = async (v, form) => {
    await api.put(path(v.capability_id), { units_per_hour: Number(v.units_per_hour) });
    form.reset();
    reload();
  };

  return (
    <div className="detail">
      {e.capabilities.map((c) => (
        <div key={c.capability_id} className="toolbar" style={{ margin: 0 }}>
          <span style={{ flex: 1 }}>{c.operation} · {c.material} <small className="muted">({c.units_per_hour} per hour)</small></span>
          <button className="link danger" onClick={() => act(() => api.del(path(c.capability_id)), reload)}>Remove</button>
        </div>
      ))}
      {!e.capabilities.length && <p className="muted">No jobs yet. Add what this machine can make.</p>}
      <Form submitLabel="Add job" onSubmit={add}>
        <div className="row">
          <Field label="Job" name="capability_id" options={caps?.map((c) => [c.capability_id, `${c.operation} · ${c.material}`]) ?? []} />
          <Field label="Units per hour" name="units_per_hour" type="number" min="0.01" step="0.01" required />
        </div>
      </Form>
    </div>
  );
}

export default function Equipment() {
  const [list, load, error] = useLoad('/wo/equipment');
  const [workshops] = useLoad('/wo/workshops');
  const [types] = useLoad('/catalog/equipment-types');
  const [caps] = useLoad('/catalog/capabilities');
  const [editing, setEditing] = useState(null);
  const [jobsFor, setJobsFor] = useState(null);

  const save = async (v) => {
    const body = {
      ...v,
      workshop_id: Number(v.workshop_id),
      type_id: Number(v.type_id),
      renting_price_per_hour: Number(v.renting_price_per_hour),
      minimum_time_slot: Number(v.minimum_time_slot),
    };
    if (editing.eid) await api.put(`/wo/equipment/${editing.eid}`, body);
    else await api.post('/wo/equipment', body);
    setEditing(null);
    load();
  };

  const remove = (e) => {
    if (confirm(`Remove ${e.model} from your listings?`)) act(() => api.del(`/wo/equipment/${e.eid}`), load);
  };

  const jobsMachine = list?.find((e) => e.eid === jobsFor);

  return (
    <section>
      <PageHead title="My machines" sub="Set prices, condition and the jobs each machine can do.">
        <button onClick={() => setEditing({})}>+ Add a machine</button>
      </PageHead>
      {error && <p className="error">{error}</p>}
      {editing && (
        <Modal title={editing.eid ? `Edit ${editing.model}` : 'New machine'} onClose={() => setEditing(null)}>
          <Form submitLabel="Save" onSubmit={save}>
            <div className="row">
              <Field label="Workshop" name="workshop_id" defaultValue={editing.workshop_id} options={workshops?.map((w) => [w.workshop_id, w.wname]) ?? []} />
              <Field label="Machine type" name="type_id" defaultValue={editing.type_id} options={types?.map((t) => [t.type_id, t.type_name]) ?? []} />
            </div>
            <Field label="Model" name="model" required defaultValue={editing.model} />
            <Field label="Description" name="description" textarea defaultValue={editing.description ?? ''} />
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
      {list?.length > 0 && (
        <table>
          <thead><tr><th>Machine</th><th>Workshop</th><th>Rate</th><th>Status</th><th>Rating</th><th>Jobs</th><th /></tr></thead>
          <tbody>
            {list.map((e) => (
              <tr key={e.eid}>
                <td><strong>{e.model}</strong><br /><small>{e.type_name} · {e.condition}</small></td>
                <td>{e.wname}</td>
                <td>{money(e.renting_price_per_hour)} / h<br /><small>min {e.minimum_time_slot} min</small></td>
                <td><span className={`badge ${opBadge[e.operational_status]}`}>{opLabel[e.operational_status]}</span></td>
                <td>{stars(e.avg_rating)}</td>
                <td><small>{e.capabilities.map((c) => `${c.operation} · ${c.material}`).join(', ') || '—'}</small></td>
                <td className="actions">
                  <button className="link" onClick={() => setJobsFor(e.eid)}>Jobs</button>
                  <button className="link" onClick={() => setEditing(e)}>Edit</button>
                  <button className="link danger" onClick={() => remove(e)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {list && !list.length && <Empty>No machines yet. Add your first one.</Empty>}
    </section>
  );
}
