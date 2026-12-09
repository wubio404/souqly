import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { act, iso, local, money, useLoad, when } from '../../util.js';

function OfferForm({ r, onDone }) {
  const submit = async (v) => {
    await api.post('/wo/offers', {
      request_id: r.request_id,
      eid: Number(v.eid),
      proposed_start: iso(v.proposed_start),
      proposed_end: iso(v.proposed_end),
      proposed_price_per_hour: Number(v.proposed_price_per_hour),
      message: v.message || undefined,
    });
    onDone();
  };

  return (
    <details>
      <summary>Make an offer</summary>
      <Form submitLabel="Send offer" onSubmit={submit}>
        <Field label="Machine" name="eid" options={r.equipment.map((e) => [e.eid, e.model])} />
        <div className="row">
          <Field label="From" name="proposed_start" type="datetime-local" required defaultValue={local(r.desired_start)} />
          <Field label="Until" name="proposed_end" type="datetime-local" required defaultValue={local(r.desired_end)} />
        </div>
        <Field label="Price per hour (EGP)" name="proposed_price_per_hour" type="number" min="0.01" step="0.01" required defaultValue={r.max_budget_per_hour ?? ''} />
        <Field label="Message" name="message" textarea />
        <small className="muted">The time must match free slots you have published.</small>
      </Form>
    </details>
  );
}

export default function Requests() {
  const [requests, load, error] = useLoad('/wo/requests');
  const [offers, loadOffers] = useLoad('/wo/offers');
  const reload = () => { load(); loadOffers(); };

  const withdraw = (o) => {
    if (confirm('Withdraw this offer?')) act(() => api.post(`/wo/offers/${o.offer_id}/withdraw`), reload);
  };

  return (
    <section>
      <h1>Open requests</h1>
      {error && <p className="error">{error}</p>}
      {requests?.map((r) => (
        <div key={r.request_id} className="card">
          <h3>
            {r.request_purpose === 'production' ? `${r.quantity} ${r.unit ?? ''} · ${r.capability}` : `${r.type_name}${r.equipment_name ? ` · ${r.equipment_name}` : ''}`}
          </h3>
          <p className="muted">
            {r.business_owner_name} (trust {r.trust_score}/100) · {when(r.desired_start)} – {when(r.desired_end)} · budget {money(r.max_budget_per_hour)} / h
          </p>
          {r.description && <p>{r.description}</p>}
          {r.my_offer_status ? <p>Your offer: <span className={`badge ${r.my_offer_status}`}>{r.my_offer_status}</span></p> : <OfferForm r={r} onDone={reload} />}
        </div>
      ))}
      {requests && !requests.length && <p className="muted">No open requests match your machines.</p>}

      <h1>My offers</h1>
      <table>
        <thead><tr><th>Request</th><th>Business owner</th><th>Machine</th><th>When</th><th>Price</th><th>Status</th><th /></tr></thead>
        <tbody>
          {offers?.map((o) => (
            <tr key={o.offer_id}>
              <td>{o.request_title}</td>
              <td>{o.business_owner_name}</td>
              <td>{o.model}</td>
              <td>{when(o.proposed_start)}<br />to {when(o.proposed_end)}</td>
              <td>{money(o.proposed_price_per_hour)} / h</td>
              <td><span className={`badge ${o.status}`}>{o.status}</span></td>
              <td className="actions">{o.status === 'pending' && <button className="link danger" onClick={() => withdraw(o)}>Withdraw</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {offers && !offers.length && <p className="muted">You have not sent any offers.</p>}
    </section>
  );
}
