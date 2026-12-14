import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, GearIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import Placeholder from '../../components/Placeholder.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import Stars from '../../components/Stars.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { iso, money, num, useLoad } from '../../util.js';

function isExactMatch(row, maxBudget) {
  if (typeof row.is_exact_match === 'boolean') return row.is_exact_match;
  const free = Number(row.free_hours || 0);
  const est = Number(row.est_hours || 0);
  const withinBudget = !maxBudget || Number(row.renting_price_per_hour) <= Number(maxBudget);
  return free >= est && withinBudget;
}

function nearReason(row, maxBudget) {
  const reasons = [];
  const free = Number(row.free_hours || 0);
  const est = Number(row.est_hours || 0);
  if (free < est) reasons.push(`Needs ${est} h free (${free} h available in window)`);
  if (maxBudget && Number(row.renting_price_per_hour) > Number(maxBudget)) {
    reasons.push(`Above budget (${money(row.renting_price_per_hour)} / hr)`);
  }
  return reasons.join(' · ') || 'Partial match';
}

function RecommendationCard({ r, nearText }) {
  const freeHours = Number(r.free_hours || 0);
  return (
    <article className="market-card">
      <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '1rem', padding: '1rem', alignItems: 'center' }}>
        <Placeholder name={r.type_name || r.model} kind="machine" ratio="4/3" compact />
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong>{r.model}</strong>
            <span className="pill-neutral">Required type: {r.type_name}</span>
          </div>
          <span className="muted caption">{r.wname}, {r.city}</span>
          <Stars rating={r.avg_rating} />
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '0.15rem' }}>
            <PriceTag value={r.renting_price_per_hour} unit="/ hr" size="sm" />
            <span className="mono caption muted">{r.units_per_hour} units/h</span>
            <span className="mono caption muted">Est. {r.est_hours} h</span>
            <span className="mono caption"><strong>Est. <PriceTag value={r.est_cost} size="sm" /></strong></span>
            <span className="mono caption muted">{freeHours} h free</span>
          </div>
          {nearText && (
            <div>
              <span className="badge pending">{nearText}</span>
            </div>
          )}
        </div>
      </div>
      <div style={{ padding: '0 1rem 1rem', display: 'flex', justifyContent: 'flex-end' }}>
        <Link to={`/equipment/${r.eid}`} className="button small">View &amp; book</Link>
      </div>
    </article>
  );
}

export default function NewRequest() {
  useTitle('New request');
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState('production');
  const [types] = useLoad('/catalog/equipment-types');
  const [caps] = useLoad('/catalog/capabilities');
  const [draft, setDraft] = useState(null);
  const [recs, setRecs] = useState(null);
  const [postError, setPostError] = useState('');
  const [posting, setPosting] = useState(false);

  const switchPurpose = (next) => {
    setPurpose(next);
    setRecs(null);
    setDraft(null);
    setPostError('');
  };

  const toBody = (v) => {
    const eqName = v.equipment_name?.trim();
    const desc = v.description?.trim();
    const unit = v.unit?.trim();
    const budget = num(v.max_budget_per_hour);
    const qty = num(v.quantity);
    return {
      request_purpose: purpose,
      ...(purpose === 'equipment' ? { type_id: Number(v.type_id) } : { capability_id: Number(v.capability_id) }),
      ...(eqName ? { equipment_name: eqName } : {}),
      ...(qty != null ? { quantity: qty } : {}),
      ...(unit ? { unit } : {}),
      ...(budget != null ? { max_budget_per_hour: budget } : {}),
      ...(desc ? { description: desc } : {}),
      desired_start: iso(v.desired_start),
      desired_end: iso(v.desired_end),
    };
  };

  const postRequest = async (body) => {
    setPostError('');
    setPosting(true);
    try {
      await api.post('/bo/requests', body);
      toast.success('Request posted');
      navigate('/bo/requests');
    } catch (e) {
      setPostError(e.message || 'Failed to post request');
      toast.error(e.message || 'Failed to post request');
    } finally {
      setPosting(false);
    }
  };

  const submit = async (v) => {
    setPostError('');
    const body = toBody(v);
    if (purpose === 'equipment') {
      await api.post('/bo/requests', body);
      toast.success('Request posted');
      navigate('/bo/requests');
      return;
    }
    const q = new URLSearchParams({
      capability_id: String(body.capability_id),
      quantity: String(body.quantity),
      desired_start: body.desired_start,
      desired_end: body.desired_end,
    });
    if (body.max_budget_per_hour != null) q.set('max_budget_per_hour', String(body.max_budget_per_hour));
    const result = await api.get(`/bo/recommendations?${q}`);
    setRecs(result);
    setDraft(body);
  };

  const maxBudget = draft?.max_budget_per_hour;
  const exactMatches = recs ? recs.filter((r) => isExactMatch(r, maxBudget)) : [];
  const nearMatches = recs ? recs.filter((r) => !isExactMatch(r, maxBudget)) : [];

  return (
    <section>
      <PageHead title="New request" />

      <div className="tabs">
        <button
          type="button"
          className={purpose === 'production' ? 'on' : ''}
          onClick={() => switchPurpose('production')}
        >
          Want something made
        </button>
        <button
          type="button"
          className={purpose === 'equipment' ? 'on' : ''}
          onClick={() => switchPurpose('equipment')}
        >
          Request a specific machine
        </button>
      </div>

      <div className={purpose === 'production' ? 'split' : 'narrow'}>
        <div className="card">
          <Form
            key={purpose}
            submitLabel={purpose === 'production' ? 'Check Machine Recommendations' : 'Post Request'}
            onSubmit={submit}
          >
            {purpose === 'equipment' ? (
              <>
                <Field
                  label="Machine type"
                  name="type_id"
                  required
                  options={types?.map((t) => [t.type_id, t.type_name]) ?? []}
                />
                <Field label="Machine name or model (optional)" name="equipment_name" />
                <div className="row">
                  <Field label="Quantity (optional)" name="quantity" type="number" min="1" step="1" />
                  <Field label="Unit (optional)" name="unit" placeholder="pieces" />
                </div>
              </>
            ) : (
              <>
                <Field
                  label="Job"
                  name="capability_id"
                  required
                  options={caps?.map((c) => [c.capability_id, `${c.operation} · ${c.material}`]) ?? []}
                />
                <div className="row">
                  <Field label="Quantity" name="quantity" type="number" min="1" step="1" required />
                  <Field label="Unit (optional)" name="unit" placeholder="pieces" />
                </div>
              </>
            )}

            <Field label="Max budget per hour (EGP, optional)" name="max_budget_per_hour" type="number" min="0.01" step="0.01" />
            <div className="row">
              <Field label="From" name="desired_start" type="datetime-local" required />
              <Field label="Until" name="desired_end" type="datetime-local" required />
            </div>
            <Field label="Description (optional)" name="description" textarea />
          </Form>
        </div>

        {purpose === 'production' && (
          <div>
            {!recs && (
              <Empty icon={<GearIcon size={22} />} title="Machine recommendations" />
            )}

            {recs && (
              <div style={{ display: 'grid', gap: '1.15rem' }}>
                {exactMatches.length > 0 && (
                  <div style={{ display: 'grid', gap: '0.85rem' }}>
                    <h2 style={{ margin: 0, color: 'var(--canvas-ink)' }}>
                      Exact matches ({exactMatches.length})
                    </h2>
                    <div className="market-grid" style={{ gridTemplateColumns: '1fr' }}>
                      {exactMatches.map((r) => (
                        <RecommendationCard key={r.eid} r={r} />
                      ))}
                    </div>
                  </div>
                )}

                {exactMatches.length === 0 && (
                  <div className="alert-info" role="status" style={{ marginBottom: 0 }}>
                    <span>No exact match satisfies all constraints in this time window and budget.</span>
                  </div>
                )}

                {nearMatches.length > 0 && (
                  <div style={{ display: 'grid', gap: '0.85rem' }}>
                    <h2 style={{ margin: 0, color: 'var(--canvas-ink)' }}>
                      Nearest / suggested options ({nearMatches.length})
                    </h2>
                    <div className="market-grid" style={{ gridTemplateColumns: '1fr' }}>
                      {nearMatches.map((r) => (
                        <RecommendationCard
                          key={r.eid}
                          r={r}
                          nearText={nearReason(r, maxBudget)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {recs.length === 0 && (
                  <Empty title="No matching machines found" />
                )}

                {postError && (
                  <div className="alert-error" role="alert">
                    <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{postError}</span>
                  </div>
                )}

                <div className="card" style={{ margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <strong>Open request to workshops</strong>
                  <button type="button" disabled={posting} onClick={() => postRequest(draft)}>
                    {posting ? 'Posting…' : 'Post as Open Request'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
