import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ShieldIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { day, useLoad, when } from '../../util.js';

const statuses = [
  ['open', 'Open'],
  ['resolved', 'Resolved'],
  ['dismissed', 'Dismissed'],
  ['', 'All'],
];

export default function Complaints() {
  useTitle('Complaints');
  const [status, setStatus] = useState('open');
  const [list, load, error, errorStatus] = useLoad(`/admin/complaints?status=${status}`);
  useRefreshOnFocus(load);
  const [deciding, setDeciding] = useState(null);

  const submitDecision = async (v) => {
    const days = Number(v.suspend_days);
    const actionTaken = v.action_taken?.trim();
    const note = v.resolution_note?.trim();
    await api.patch(`/admin/complaints/${deciding.complaint_id}`, {
      status: v.status,
      ...(actionTaken ? { action_taken: actionTaken } : {}),
      ...(note ? { resolution_note: note } : {}),
      ...(v.status === 'resolved' && days > 0 ? { suspend_until: new Date(Date.now() + days * 864e5).toISOString() } : {}),
    });
    toast.success('Complaint updated');
    setDeciding(null);
    load();
  };

  return (
    <section>
      <PageHead title="Complaints" />

      <div className="tabs">
        {statuses.map(([v, t]) => (
          <button key={v} type="button" className={status === v ? 'on' : ''} onClick={() => setStatus(v)}>
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className={errorStatus === 404 ? 'alert-info' : 'alert-error'} role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorStatus === 404 ? 'This section is waiting for the backend endpoint.' : error}</span>
        </div>
      )}

      {!list && !error && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="skeleton" style={{ height: 140 }} />
          <div className="skeleton" style={{ height: 140 }} />
        </div>
      )}

      {list?.map((c) => (
        <article key={c.complaint_id} className="admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: '0 0 0.25rem', textTransform: 'capitalize' }}>
                {c.type.replaceAll('_', ' ')}: {c.filed_by} against {c.business_owner_name}
              </h3>
              <div className="muted caption">
                Filed {day(c.filed_at)} · {c.model}, <span className="mono">{when(c.start_time)} – {when(c.end_time)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className={`badge ${c.business_owner_status}`}>Account {c.business_owner_status}</span>
              <span className={`badge ${c.status}`}>{c.status}</span>
            </div>
          </div>

          <p style={{ margin: 0 }}>{c.description}</p>

          <div className="order-card-foot">
            {c.status === 'open' ? (
              <div style={{ marginLeft: 'auto' }}>
                <button type="button" className="small" onClick={() => setDeciding(c)}>
                  Decide
                </button>
              </div>
            ) : (
              <span className="muted caption">
                Handled by <strong>{c.handled_by}</strong>: {c.action_taken ?? 'no action'}.
                {c.resolution_note ? ` ${c.resolution_note}` : ''}
              </span>
            )}
          </div>
        </article>
      ))}

      {list && !list.length && (
        <Empty icon={<ShieldIcon size={22} />} title="No complaints here" />
      )}

      {deciding && (
        <Modal title={`Review complaint against ${deciding.business_owner_name}`} onClose={() => setDeciding(null)}>
          <Form submitLabel="Save decision" onSubmit={submitDecision}>
            <div className="row">
              <Field
                label="Decision"
                name="status"
                options={[['resolved', 'Uphold complaint'], ['dismissed', 'Dismiss']]}
              />
              <Field
                label={`Suspend ${deciding.business_owner_name} (days)`}
                name="suspend_days"
                type="number"
                min="0"
                defaultValue="0"
              />
            </div>
            <Field label="Action taken" name="action_taken" />
            <Field label="Note" name="resolution_note" textarea />
          </Form>
        </Modal>
      )}
    </section>
  );
}
