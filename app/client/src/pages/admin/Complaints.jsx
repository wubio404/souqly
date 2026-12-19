import { useMemo, useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, ShieldIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { day, useLoad, when } from '../../util.js';

const tabs = [
  ['open', 'Open', ['open', 'pending']],
  ['resolved', 'Resolved', ['resolved']],
  ['dismissed', 'Dismissed', ['dismissed']],
  ['all', 'All', null],
];

function complaintPriority(c) {
  if (c.status === 'open' || c.status === 'pending') return 1;
  if (c.status === 'in_progress' || c.status === 'under_review') return 2;
  return 3;
}

function sortComplaints(list) {
  return [...list].sort((a, b) => {
    const pa = complaintPriority(a);
    const pb = complaintPriority(b);
    if (pa !== pb) return pa - pb;
    if (pa === 1) {
      return new Date(a.filed_at) - new Date(b.filed_at) || a.complaint_id - b.complaint_id;
    }
    return new Date(b.filed_at) - new Date(a.filed_at) || b.complaint_id - a.complaint_id;
  });
}

export default function Complaints() {
  useTitle('Complaints');
  const [tab, setTab] = useState(null);
  const [rawList, load, error, errorStatus] = useLoad('/admin/complaints');
  useRefreshOnFocus(load);
  const [deciding, setDeciding] = useState(null);
  const [decisionStatus, setDecisionStatus] = useState('resolved');
  const [suspendDays, setSuspendDays] = useState('0');

  const openDecision = (c) => {
    setDecisionStatus('resolved');
    setSuspendDays('0');
    setDeciding(c);
  };

  const handleDecisionChange = (e) => {
    const next = e.target.value;
    setDecisionStatus(next);
    if (next === 'dismissed') setSuspendDays('0');
  };

  const isDismissed = decisionStatus === 'dismissed';

  const ordered = useMemo(
    () => (Array.isArray(rawList) ? sortComplaints(rawList) : null),
    [rawList],
  );

  const inTab = (key) => {
    if (!ordered) return [];
    const allowed = tabs.find((t) => t[0] === key)?.[2];
    return allowed ? ordered.filter((c) => allowed.includes(c.status)) : ordered;
  };

  const activeTab = tab ?? (inTab('open').length > 0 ? 'open' : 'all');
  const shown = inTab(activeTab);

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
        {tabs.map(([v, t]) => (
          <button key={v} type="button" className={activeTab === v ? 'on' : ''} onClick={() => setTab(v)}>
            {t} ({inTab(v).length})
          </button>
        ))}
      </div>

      {error && (
        <div className={errorStatus === 404 ? 'alert-info' : 'alert-error'} role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorStatus === 404 ? 'This section is waiting for the backend endpoint.' : error}</span>
        </div>
      )}

      {!ordered && !error && (
        <div style={{ display: 'grid', gap: '1rem' }}>
          <div className="skeleton" style={{ height: 140 }} />
          <div className="skeleton" style={{ height: 140 }} />
        </div>
      )}

      {shown.map((c) => (
        <article key={c.complaint_id} className="admin-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: '0 0 0.25rem', textTransform: 'capitalize' }}>
                {String(c.type || '').replaceAll('_', ' ')}: {c.filed_by} against {c.business_owner_name}
              </h3>
              <div className="muted caption">
                Filed {day(c.filed_at)} · {c.model}, <span className="mono">{when(c.start_time)} – {when(c.end_time)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              {c.business_owner_status && (
                <span className={`badge ${c.business_owner_status}`}>Account {c.business_owner_status}</span>
              )}
              <span className={`badge ${c.status}`}>{c.status}</span>
            </div>
          </div>

          <p style={{ margin: 0 }}>{c.description}</p>

          <div className="order-card-foot">
            {c.status === 'open' || c.status === 'pending' ? (
              <div style={{ marginLeft: 'auto' }}>
                <button type="button" className="small" onClick={() => openDecision(c)}>
                  Decide
                </button>
              </div>
            ) : (
              <span className="muted caption">
                Handled by <strong>{c.handled_by || 'Admin'}</strong>: {c.action_taken ?? 'no action'}.
                {c.resolution_note ? ` ${c.resolution_note}` : ''}
              </span>
            )}
          </div>
        </article>
      ))}

      {ordered && !shown.length && (
        <Empty icon={<ShieldIcon size={22} />} title="No complaints here" />
      )}

      {deciding && (
        <Modal title={`Review complaint against ${deciding.business_owner_name}`} onClose={() => setDeciding(null)}>
          <Form submitLabel="Save decision" onSubmit={submitDecision}>
            <div className="row">
              <Field
                label="Decision"
                name="status"
                value={decisionStatus}
                onChange={handleDecisionChange}
                options={[['resolved', 'Uphold complaint'], ['dismissed', 'Dismiss']]}
              />
              <Field
                label={`Suspend ${deciding.business_owner_name} (days)`}
                name="suspend_days"
                type="number"
                min="0"
                step="1"
                required
                className={isDismissed ? 'field-muted' : ''}
                value={isDismissed ? '0' : suspendDays}
                onChange={(e) => {
                  if (!isDismissed) setSuspendDays(e.target.value);
                }}
                readOnly={isDismissed}
                aria-disabled={isDismissed}
              />
            </div>
            <Field label="Action taken (optional)" name="action_taken" />
            <Field label="Note (optional)" name="resolution_note" textarea />
          </Form>
        </Modal>
      )}
    </section>
  );
}
