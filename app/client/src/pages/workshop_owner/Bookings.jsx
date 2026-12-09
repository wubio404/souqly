import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import RateForm from '../../components/RateForm.jsx';
import { act, money, useLoad, when } from '../../util.js';

const tabs = [
  ['pending', 'New requests', ['pending']],
  ['accepted', 'Active', ['accepted']],
  ['history', 'History', ['completed', 'cancelled', 'rejected']],
];

const problems = [['damage', 'Damaged machine'], ['late_return', 'Late return'], ['no_show', 'Did not show up'], ['misuse', 'Misuse'], ['other', 'Other']];

function Complaint({ b, onDone }) {
  const submit = async (v) => {
    await api.post(`/wo/bookings/${b.booking_id}/complaint`, v);
    onDone();
  };
  return (
    <details className="pop">
      <summary>File a complaint</summary>
      <Form submitLabel="Send complaint" onSubmit={submit}>
        <Field label="Problem" name="type" options={problems} />
        <Field label="What happened?" name="description" textarea required />
      </Form>
    </details>
  );
}

export default function Bookings() {
  const [bookings, load, error] = useLoad('/wo/bookings');
  const [tab, setTab] = useState('pending');
  const inTab = (key) => bookings?.filter((b) => tabs.find((t) => t[0] === key)[2].includes(b.status)) ?? [];
  const shown = inTab(tab);

  const respond = (b, decision) => act(() => api.post(`/wo/bookings/${b.booking_id}/respond`, { decision }), load);
  const complete = (b) => {
    if (confirm(`Mark the booking of ${b.model} by ${b.business_owner_name} as completed?`)) act(() => api.post(`/wo/bookings/${b.booking_id}/complete`), load);
  };

  return (
    <section>
      <PageHead title="Bookings" sub="Accept new bookings, finish active ones, and rate business owners." />
      <div className="tabs">
        {tabs.map(([key, label]) => (
          <button key={key} className={tab === key ? 'on' : ''} onClick={() => setTab(key)}>{label} ({inTab(key).length})</button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {shown.length > 0 && (
        <table>
          <thead><tr><th>Machine</th><th>Business owner</th><th>When</th><th>Value</th><th>Status</th><th /></tr></thead>
          <tbody>
            {shown.map((b) => (
              <tr key={b.booking_id}>
                <td><strong>{b.model}</strong><br /><small>{b.wname}{b.from_offer ? ' · from your offer' : ''}</small></td>
                <td>
                  {b.business_owner_name}<br />
                  <small>Trust score {b.trust_score}/100</small>
                  {tab === 'accepted' && <><br /><small>{b.business_owner_phone} · {b.business_owner_email}</small></>}
                </td>
                <td>{when(b.start_time)}<br /><small>{b.duration} hours</small></td>
                <td>{money(b.total_price)}</td>
                <td><span className={`badge ${b.status}`}>{b.status}</span></td>
                <td>
                  {b.status === 'pending' && (
                    <div className="actions">
                      <button className="small" onClick={() => respond(b, 'accepted')}>Accept</button>
                      <button className="ghost small" onClick={() => respond(b, 'rejected')}>Reject</button>
                    </div>
                  )}
                  {b.status === 'accepted' && <button className="small" onClick={() => complete(b)}>Mark completed</button>}
                  {b.status === 'completed' && !b.reviewed && <RateForm path={`/wo/bookings/${b.booking_id}/review`} label="Rate business owner" onDone={load} />}
                  {b.status === 'completed' && !b.complained && <Complaint b={b} onDone={load} />}
                  {b.complained && <small>Complaint filed</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {bookings && !shown.length && <Empty>Nothing here.</Empty>}
    </section>
  );
}
