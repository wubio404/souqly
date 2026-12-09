import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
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
    <details className="pop">
      <summary>Decide</summary>
      <Form submitLabel="Save decision" onSubmit={submit}>
        <div className="row">
          <Field label="Decision" name="status" options={[['resolved', 'Uphold complaint'], ['dismissed', 'Dismiss']]} />
          <Field label={`Suspend ${c.business_owner_name} (days)`} name="suspend_days" type="number" min="0" defaultValue="0" />
        </div>
        <Field label="Action taken" name="action_taken" />
        <Field label="Note" name="resolution_note" textarea />
      </Form>
    </details>
  );
}

export default function Complaints() {
  const [status, setStatus] = useState('open');
  const [list, load, error] = useLoad(`/admin/complaints?status=${status}`);

  return (
    <section>
      <PageHead title="Complaints" sub="Filed by workshop owners about completed bookings." />
      <div className="tabs">
        {statuses.map(([v, t]) => <button key={v} className={status === v ? 'on' : ''} onClick={() => setStatus(v)}>{t}</button>)}
      </div>
      {error && <p className="error">{error}</p>}
      {list?.map((c) => (
        <div key={c.complaint_id} className="card">
          <div className="page-head" style={{ marginBottom: '0.5rem' }}>
            <div>
              <h3>{c.type.replaceAll('_', ' ')}: {c.filed_by} against {c.business_owner_name}</h3>
              <small className="muted">Filed {day(c.filed_at)} · {c.model}, {when(c.start_time)} – {when(c.end_time)} · account {c.business_owner_status}</small>
            </div>
            <span className={`badge ${c.status}`}>{c.status}</span>
          </div>
          <p>{c.description}</p>
          {c.status === 'open' ? (
            <Decide c={c} onDone={load} />
          ) : (
            <p className="muted">Handled by {c.handled_by}: {c.action_taken ?? 'no action'}. {c.resolution_note}</p>
          )}
        </div>
      ))}
      {list && !list.length && <Empty>No complaints here.</Empty>}
    </section>
  );
}
