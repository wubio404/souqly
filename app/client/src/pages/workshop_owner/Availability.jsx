import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { act, useLoad, when } from '../../util.js';

export default function Availability() {
  const [list] = useLoad('/wo/equipment');
  const [eid, setEid] = useState('');
  const [slots, load, error] = useLoad(eid && `/wo/equipment/${eid}/slots`);
  const [msg, setMsg] = useState('');

  const publish = async (v) => {
    const r = await api.post(`/wo/equipment/${eid}/slots`, v);
    setMsg(`${r.created} time slots published.`);
    load();
  };

  return (
    <section>
      <h1>Availability</h1>
      <div className="toolbar">
        <select value={eid} onChange={(e) => { setEid(e.target.value); setMsg(''); }}>
          <option value="">Choose a machine</option>
          {list?.map((e) => <option key={e.eid} value={e.eid}>{e.model} · {e.wname}</option>)}
        </select>
      </div>
      {eid && (
        <>
          <div className="card narrow">
            <h3>Publish free time</h3>
            {msg && <p className="success">{msg}</p>}
            <Form submitLabel="Publish" onSubmit={publish}>
              <div className="row">
                <Field label="From date" name="from_date" type="date" required />
                <Field label="To date" name="to_date" type="date" required />
              </div>
              <div className="row">
                <Field label="Daily from" name="start_time" type="time" required defaultValue="09:00" />
                <Field label="Daily until" name="end_time" type="time" required defaultValue="17:00" />
              </div>
            </Form>
          </div>
          {error && <p className="error">{error}</p>}
          <table>
            <thead><tr><th>Starts</th><th>Ends</th><th>Status</th><th>Booked by</th><th /></tr></thead>
            <tbody>
              {slots?.map((s) => (
                <tr key={s.slot_id}>
                  <td>{when(s.start_time)}</td>
                  <td>{when(s.end_time)}</td>
                  <td><span className={`badge ${s.status}`}>{s.status}</span></td>
                  <td>{s.booked_by ?? '—'}</td>
                  <td className="actions">
                    {s.status === 'available' && <button className="link danger" onClick={() => act(() => api.del(`/wo/slots/${s.slot_id}`), load)}>Remove</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {slots && !slots.length && <p className="muted">No upcoming time published.</p>}
        </>
      )}
    </section>
  );
}
