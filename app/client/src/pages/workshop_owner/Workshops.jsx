import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { Modal, PageHead } from '../../components/Page.jsx';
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
      <PageHead title="My workshops" sub="Where your machines are and when you are open.">
        <button onClick={() => setEditing({})}>+ Add a workshop</button>
      </PageHead>
      {error && <p className="error">{error}</p>}
      {editing && (
        <Modal title={editing.workshop_id ? `Edit ${editing.wname}` : 'New workshop'} onClose={() => setEditing(null)}>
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
        </Modal>
      )}
      {workshops?.map((w) => (
        <div key={w.workshop_id} className="card">
          <div className="page-head">
            <div>
              <h3>{w.wname}</h3>
              <p className="muted">{w.street}, {w.city}, {w.governorate} · {w.working_days} {hm(w.open_time)}–{hm(w.close_time)}</p>
            </div>
            <div className="actions">
              <button className="ghost small" onClick={() => setEditing(w)}>Edit</button>
              <button className="link danger" onClick={() => remove(w)}>Delete</button>
            </div>
          </div>
          <div className="stats">
            <div className="stat"><strong>{w.total_equipment}</strong><span>machines</span></div>
            <div className="stat"><strong>{w.available_equipment}</strong><span>working</span></div>
            <div className="stat"><strong>{w.rented_equipment}</strong><span>rented now</span></div>
            <div className="stat"><strong>{w.in_maintenance_equipment}</strong><span>in maintenance</span></div>
            <div className="stat"><strong>{w.completed_bookings}</strong><span>completed bookings</span></div>
            <div className="stat"><strong>{w.pending_requests}</strong><span>waiting for you</span></div>
          </div>
        </div>
      ))}
    </section>
  );
}
