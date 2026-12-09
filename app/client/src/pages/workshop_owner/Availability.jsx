import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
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
      <PageHead title="Availability" sub="Publish when a machine is free. Business owners can only book published time." />
      <div className="toolbar">
        <select value={eid} onChange={(e) => { setEid(e.target.value); setMsg(''); }}>
          <option value="">Choose a machine</option>
          {list?.map((e) => <option key={e.eid} value={e.eid}>{e.model} · {e.wname}</option>)}
        </select>
      </div>
      {!eid && <Empty>Choose a machine to see and publish its free time.</Empty>}
      {eid && (
        <div className="split">
          <div>
            {error && <p className="error">{error}</p>}
            {slots?.length > 0 && (
              <table>
                <thead><tr><th>Starts</th><th>Ends</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {slots.map((s) => (
                    <tr key={s.slot_id}>
                      <td>{when(s.start_time)}</td>
                      <td>{when(s.end_time)}</td>
                      <td><span className={`badge ${s.status}`}>{s.status}</span>{s.booked_by && <><br /><small>{s.booked_by}</small></>}</td>
                      <td className="actions">
                        {s.status === 'available' && <button className="link danger" onClick={() => act(() => api.del(`/wo/slots/${s.slot_id}`), load)}>Remove</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {slots && !slots.length && <Empty>No upcoming time published.</Empty>}
          </div>
          <div className="card">
            <h3>Publish free time</h3>
            <p className="muted">Each day in the range is split into blocks of the machine's minimum booking time.</p>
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
        </div>
      )}
    </section>
  );
}
