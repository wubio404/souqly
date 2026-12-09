import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { act, money, stars, useLoad } from '../../util.js';

const conditions = [['new', 'New'], ['good', 'Good'], ['fair', 'Fair']];
const opStatuses = [['operational', 'Working'], ['maintenance', 'In maintenance'], ['out_of_service', 'Out of service']];
const opLabel = Object.fromEntries(opStatuses);

function Capabilities({ e, caps, reload }) {
  const path = (id) => `/wo/equipment/${e.eid}/capabilities/${id}`;

  const add = async (v, form) => {
    await api.put(path(v.capability_id), { units_per_hour: Number(v.units_per_hour) });
    form.reset();
    reload();
  };

  return (
    <div className="detail">
      <table>
        <thead><tr><th>Job</th><th>Units per hour</th><th /></tr></thead>
        <tbody>
          {e.capabilities.map((c) => (
            <tr key={c.capability_id}>
              <td>{c.operation} · {c.material}</td>
              <td>{c.units_per_hour}</td>
              <td className="actions"><button className="link danger" onClick={() => act(() => api.del(path(c.capability_id)), reload)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Form submitLabel="Add or update job" onSubmit={add}>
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

  return (
    <section>
      <h1>My machines</h1>
      {error && <p className="error">{error}</p>}
      <button onClick={() => setEditing({})}>Add a machine</button>
      {editing && (
        <div className="card narrow" key={editing.eid ?? 'new'}>
          <h3>{editing.eid ? `Edit ${editing.model}` : 'New machine'}</h3>
          <Form submitLabel="Save" onSubmit={save}>
            <Field label="Workshop" name="workshop_id" defaultValue={editing.workshop_id} options={workshops?.map((w) => [w.workshop_id, w.wname]) ?? []} />
            <Field label="Machine type" name="type_id" defaultValue={editing.type_id} options={types?.map((t) => [t.type_id, t.type_name]) ?? []} />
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
          <button className="link" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      )}
      <table>
        <thead><tr><th>Machine</th><th>Workshop</th><th>Rate</th><th>Status</th><th>Rating</th><th>Jobs</th><th /></tr></thead>
        <tbody>
          {list?.map((e) => (
            <tr key={e.eid}>
              <td><strong>{e.model}</strong><br /><small className="muted">{e.type_name} · {e.condition}</small></td>
              <td>{e.wname}</td>
              <td>{money(e.renting_price_per_hour)} / h<br /><small className="muted">min {e.minimum_time_slot} min</small></td>
              <td>{opLabel[e.operational_status]}</td>
              <td>{stars(e.avg_rating)}</td>
              <td><small>{e.capabilities.map((c) => `${c.operation} · ${c.material}`).join(', ') || '—'}</small></td>
              <td className="actions">
                <button className="link" onClick={() => setJobsFor(jobsFor === e.eid ? null : e.eid)}>Jobs</button>
                <button className="link" onClick={() => setEditing(e)}>Edit</button>
                <button className="link danger" onClick={() => remove(e)}>Remove</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {list?.filter((e) => e.eid === jobsFor).map((e) => (
        <div key={e.eid} className="card">
          <h3>What {e.model} can do</h3>
          <Capabilities e={e} caps={caps} reload={load} />
        </div>
      ))}
    </section>
  );
}
