import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { GearIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import Placeholder from '../../components/Placeholder.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import Stars from '../../components/Stars.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { iso, num, useLoad } from '../../util.js';

const purposes = [['production', 'I need something made'], ['equipment', 'I need a specific machine']];

export default function NewRequest() {
  useTitle('New request');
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
    try {
      await api.post('/bo/requests', body);
      toast.success('Request posted');
      navigate('/bo/requests');
    } catch (e) {
      toast.error(e.message);
    }
  };

  const submit = async (v) => {
    const body = toBody(v);
    if (purpose === 'equipment') return post(body);
    const q = {
      capability_id: body.capability_id,
      quantity: body.quantity,
      desired_start: body.desired_start,
      desired_end: body.desired_end,
    };
    if (body.max_budget_per_hour) q.max_budget_per_hour = body.max_budget_per_hour;
    setRecs(await api.get(`/bo/recommendations?${new URLSearchParams(q)}`));
    setDraft(body);
  };

  return (
    <section>
      <PageHead title="New request" sub="Describe what you need. We suggest machines, or workshops send you offers." />
      <div className="split">
        <div className="card">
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

        <div>
          {!recs && (
            <Empty icon={<GearIcon size={22} />} title="Recommended machines appear here">
              Fill out a production job on the left to see matching machines with estimated hours and cost.
            </Empty>
          )}

          {recs && (
            <div style={{ display: 'grid', gap: '1rem' }}>
              <h2 style={{ margin: 0 }}>Recommended machines</h2>
              {recs.length > 0 ? (
                <div className="market-grid" style={{ gridTemplateColumns: '1fr' }}>
                  {recs.map((r) => (
                    <article key={r.eid} className="market-card">
                      <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '1rem', padding: '1rem', alignItems: 'center' }}>
                        <Placeholder name={r.type_name || r.model} kind="machine" ratio="4/3" compact />
                        <div style={{ display: 'grid', gap: '0.3rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <strong>{r.model}</strong>
                            <span className="pill-neutral">{r.type_name}</span>
                          </div>
                          <span className="muted caption">{r.wname}, {r.city}</span>
                          <Stars rating={r.avg_rating} />
                          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                            <PriceTag value={r.renting_price_per_hour} unit="/ hr" size="sm" />
                            <span className="mono caption muted">Est. {r.est_hours} h</span>
                            <span className="mono caption"><strong>Est. <PriceTag value={r.est_cost} size="sm" /></strong></span>
                            <span className="mono caption muted">{r.free_hours} h free</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ padding: '0 1rem 1rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <Link to={`/equipment/${r.eid}`} className="button small">Book machine</Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty title="No machine matches right now">
                  Post your request so workshops can respond with custom offers.
                </Empty>
              )}

              <div className="card" style={{ margin: 0 }}>
                <p style={{ margin: '0 0 0.75rem' }}>
                  Nothing fits? Send this job request and workshops will reply with offers.
                </p>
                <button type="button" onClick={() => post(draft)}>
                  Send request
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
