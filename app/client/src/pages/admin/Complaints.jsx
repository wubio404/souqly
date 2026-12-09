import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { day, useLoad, when } from '../../util.js';

const statuses = [['open', 'Open'], ['resolved', 'Resolved'], ['dismissed', 'Dismissed'], ['', 'All']];

function Decide({ c, onDone }) {
  const submit = async (v) => {
    const days = Number(v.suspend_days);
    await api.patch(`/admin/complaints/${c.complaint_id}`, {
      status: v.status,
      action_taken: v.action_taken || undefined,
      resolution_note: v.resolution_note || undefined,
      suspend_until: v.status === 'resolved' && days > 0 ? new Date(Date.now() + days * 864e5).toISOString() : undefined,
    });
    onDone();
  };

  return (
    <Form submitLabel="Save decision" onSubmit={submit}>
      <div className="row">
        <Field label="Decision" name="status" options={[['resolved', 'Uphold complaint'], ['dismissed', 'Dismiss']]} />
        <Field label={`Suspend ${c.business_owner_name} for (days)`} name="suspend_days" type="number" min="0" defaultValue="0" />
      </div>
      <Field label="Action taken" name="action_taken" />
      <Field label="Note" name="resolution_note" textarea />
    </Form>
  );
}

export default function Complaints() {
  const [status, setStatus] = useState('open');
  const [list, load, error] = useLoad(`/admin/complaints?status=${status}`);

  return (
    <section>
      <h1>Complaints</h1>
      <div className="toolbar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {statuses.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      {list?.map((c) => (
        <div key={c.complaint_id} className="card">
          <h3>{c.type.replaceAll('_', ' ')} · <span className={`badge ${c.status}`}>{c.status}</span></h3>
          <p className="muted">
            Filed {day(c.filed_at)} by {c.filed_by} against {c.business_owner_name} ({c.business_owner_status}) · {c.model}, {when(c.start_time)} – {when(c.end_time)}
          </p>
          <p>{c.description}</p>
          {c.status === 'open' ? (
            <Decide c={c} onDone={load} />
          ) : (
            <p>Handled by {c.handled_by}: {c.action_taken ?? '—'}. {c.resolution_note}</p>
          )}
        </div>
      ))}
      {list && !list.length && <p className="muted">No complaints.</p>}
    </section>
  );
}
