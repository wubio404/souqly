import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { iso, money, num, stars, useLoad } from '../../util.js';

const purposes = [['production', 'I need something made'], ['equipment', 'I need a specific machine']];

export default function NewRequest() {
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState('production');
  const [types] = useLoad('/catalog/equipment-types');
  const [caps] = useLoad('/catalog/capabilities');
  const [draft, setDraft] = useState(null);
  const [recs, setRecs] = useState(null);

  const toBody = (v) => ({
    request_purpose: purpose,
    type_id: purpose === 'equipment' ? Number(v.type_id) : undefined,
    equipment_name: v.equipment_name || undefined,
    capability_id: purpose === 'production' ? Number(v.capability_id) : undefined,
    quantity: num(v.quantity),
    unit: v.unit || undefined,
    max_budget_per_hour: num(v.max_budget_per_hour),
    description: v.description || undefined,
    desired_start: iso(v.desired_start),
    desired_end: iso(v.desired_end),
  });

  const post = async (body) => {
    await api.post('/bo/requests', body);
    navigate('/bo/requests');
  };

  const submit = async (v) => {
    const body = toBody(v);
    if (purpose === 'equipment') return post(body);
    const q = { capability_id: body.capability_id, quantity: body.quantity, desired_start: body.desired_start, desired_end: body.desired_end };
    if (body.max_budget_per_hour) q.max_budget_per_hour = body.max_budget_per_hour;
    setRecs(await api.get(`/bo/recommendations?${new URLSearchParams(q)}`));
    setDraft(body);
  };

  return (
    <section>
      <h1>New request</h1>
      <div className="narrow">
        <Form submitLabel={purpose === 'production' ? 'Find machines' : 'Post request'} onSubmit={submit}>
          <Field label="What do you need?" value={purpose} onChange={(e) => { setPurpose(e.target.value); setRecs(null); }} options={purposes} />
          {purpose === 'equipment' && (
            <>
              <Field label="Machine type" name="type_id" options={types?.map((t) => [t.type_id, t.type_name]) ?? []} />
              <Field label="Machine name or model (optional)" name="equipment_name" />
            </>
          )}
          {purpose === 'production' && (
            <>
              <Field label="Job" name="capability_id" options={caps?.map((c) => [c.capability_id, `${c.operation} · ${c.material}`]) ?? []} />
              <div className="row">
                <Field label="Quantity" name="quantity" type="number" min="1" required />
                <Field label="Unit" name="unit" placeholder="pieces" />
              </div>
            </>
          )}
          <Field label="Max budget per hour (EGP)" name="max_budget_per_hour" type="number" min="0" step="0.01" />
          <div className="row">
            <Field label="From" name="desired_start" type="datetime-local" required />
            <Field label="Until" name="desired_end" type="datetime-local" required />
          </div>
          <Field label="Details" name="description" textarea />
        </Form>
      </div>

      {recs && (
        <>
          <h3>Machines that can do it</h3>
          <table>
            <thead><tr><th>Machine</th><th>Workshop</th><th>Rate</th><th>Est. time</th><th>Est. cost</th><th>Free hours</th><th>Rating</th><th /></tr></thead>
            <tbody>
              {recs.map((r) => (
                <tr key={r.eid}>
                  <td>{r.model}<br /><small className="muted">{r.type_name}</small></td>
                  <td>{r.wname}, {r.city}</td>
                  <td>{money(r.renting_price_per_hour)} / h</td>
                  <td>{r.est_hours} h</td>
                  <td>{money(r.est_cost)}</td>
                  <td>{r.free_hours} h</td>
                  <td>{stars(r.avg_rating)}</td>
                  <td className="actions"><Link to={`/equipment/${r.eid}`}>Book</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!recs.length && <p className="muted">No machine matches right now.</p>}
          <p>Nothing fits? Post your request and workshops will send you offers.</p>
          <button onClick={() => post(draft).catch((e) => alert(e.message))}>Post request</button>
        </>
      )}
    </section>
  );
}
