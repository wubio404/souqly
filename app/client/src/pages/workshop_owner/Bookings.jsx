import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import RateForm from '../../components/RateForm.jsx';
import { act, money, useLoad, when } from '../../util.js';

const tabs = [
  ['pending', 'New requests', ['pending']],
  ['accepted', 'Active', ['accepted']],
  ['history', 'History', ['completed', 'cancelled', 'rejected']],
];

function Complaint({ b, onDone }) {
  const submit = async (v) => {
    await api.post(`/wo/bookings/${b.booking_id}/complaint`, v);
    onDone();
  };
  return (
    <details>
      <summary>File a complaint</summary>
      <Form submitLabel="Send complaint" onSubmit={submit}>
        <Field label="Problem" name="type" options={[['damage', 'Damaged machine'], ['late_return', 'Late return'], ['no_show', 'Did not show up'], ['misuse', 'Misuse'], ['other', 'Other']]} />
        <Field label="What happened?" name="description" textarea required />
      </Form>
    </details>
  );
}

export default function Bookings() {
  const [bookings, load, error] = useLoad('/wo/bookings');
  const [tab, setTab] = useState('pending');
  const statuses = tabs.find((t) => t[0] === tab)[2];
  const shown = bookings?.filter((b) => statuses.includes(b.status)) ?? [];

  const respond = (b, decision) => act(() => api.post(`/wo/bookings/${b.booking_id}/respond`, { decision }), load);
  const complete = (b) => {
    if (confirm(`Mark the booking of ${b.model} by ${b.business_owner_name} as completed?`)) act(() => api.post(`/wo/bookings/${b.booking_id}/complete`), load);
  };

  return (
    <section>
      <h1>Bookings</h1>
      <div className="tabs">
        {tabs.map(([key, label]) => (
          <button key={key} className={tab === key ? '' : 'secondary'} onClick={() => setTab(key)}>
            {label} ({bookings?.filter((b) => tabs.find((t) => t[0] === key)[2].includes(b.status)).length ?? 0})
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Machine</th><th>Business owner</th><th>When</th><th>Value</th><th>Status</th><th /></tr></thead>
        <tbody>
          {shown.map((b) => (
            <tr key={b.booking_id}>
              <td>{b.model}<br /><small className="muted">{b.wname}{b.from_offer ? ' · from your offer' : ''}</small></td>
              <td>
                {b.business_owner_name}<br />
                <small className="muted">Trust {b.trust_score}/100</small>
                {tab === 'accepted' && <><br /><small>{b.business_owner_phone} · {b.business_owner_email}</small></>}
              </td>
              <td>{when(b.start_time)}<br /><small className="muted">{b.duration} hours</small></td>
              <td>{money(b.total_price)}</td>
              <td><span className={`badge ${b.status}`}>{b.status}</span></td>
              <td>
                {b.status === 'pending' && (
                  <div className="actions">
                    <button className="link" onClick={() => respond(b, 'accepted')}>Accept</button>
                    <button className="link danger" onClick={() => respond(b, 'rejected')}>Reject</button>
                  </div>
                )}
                {b.status === 'accepted' && <button className="link" onClick={() => complete(b)}>Mark completed</button>}
                {b.status === 'completed' && !b.reviewed && <RateForm path={`/wo/bookings/${b.booking_id}/review`} label="Rate business owner" onDone={load} />}
                {b.status === 'completed' && !b.complained && <Complaint b={b} onDone={load} />}
                {b.complained && <small className="muted">Complaint filed</small>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {bookings && !shown.length && <p className="muted">Nothing here.</p>}
    </section>
  );
}
