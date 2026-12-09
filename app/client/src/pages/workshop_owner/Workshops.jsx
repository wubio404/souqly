import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { act, hm, useLoad } from '../../util.js';

export default function Workshops() {
  const [workshops, load, error] = useLoad('/wo/workshops');
  const [editing, setEditing] = useState(null);

  const save = async (v) => {
    if (editing.workshop_id) await api.put(`/wo/workshops/${editing.workshop_id}`, v);
    else await api.post('/wo/workshops', v);
    setEditing(null);
    load();
  };

  const remove = (w) => {
    if (confirm(`Delete the workshop “${w.wname}”?`)) act(() => api.del(`/wo/workshops/${w.workshop_id}`), load);
  };

  return (
    <section>
      <h1>My workshops</h1>
      {error && <p className="error">{error}</p>}
      <button onClick={() => setEditing({})}>Add a workshop</button>
      {editing && (
        <div className="card narrow" key={editing.workshop_id ?? 'new'}>
          <h3>{editing.workshop_id ? `Edit ${editing.wname}` : 'New workshop'}</h3>
          <Form submitLabel="Save" onSubmit={save}>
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
            <Field label="Working days" name="working_days" required defaultValue={editing.working_days ?? 'Sun-Thu'} />
          </Form>
          <button className="link" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      )}
      <table>
        <thead><tr><th>Workshop</th><th>Hours</th><th>Machines</th><th>Available</th><th>Rented now</th><th>In maintenance</th><th>Completed</th><th>Waiting</th><th /></tr></thead>
        <tbody>
          {workshops?.map((w) => (
            <tr key={w.workshop_id}>
              <td><strong>{w.wname}</strong><br /><small className="muted">{w.street}, {w.city}, {w.governorate}</small></td>
              <td>{w.working_days}<br /><small className="muted">{hm(w.open_time)}–{hm(w.close_time)}</small></td>
              <td>{w.total_equipment}</td>
              <td>{w.available_equipment}</td>
              <td>{w.rented_equipment}</td>
              <td>{w.in_maintenance_equipment}</td>
              <td>{w.completed_bookings}</td>
              <td>{w.pending_requests}</td>
              <td className="actions">
                <button className="link" onClick={() => setEditing(w)}>Edit</button>
                <button className="link danger" onClick={() => remove(w)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
