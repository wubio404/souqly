import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../../api.js';
import CapabilitySelector from '../../components/CapabilitySelector.jsx';
import EntityImage from '../../components/EntityImage.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, GearIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import Stars from '../../components/Stars.jsx';
import { toast } from '../../toast.js';
import { iso, money, num, useLoad } from '../../util.js';

function isExactMatch(row, maxBudget) {
  if (typeof row.is_exact_match === 'boolean') return row.is_exact_match;
  const free = Number(row.free_hours ?? 0);
  const est = Number(row.est_hours ?? 0);
  const withinBudget = !maxBudget || Number(row.renting_price_per_hour) <= Number(maxBudget);
  return free >= est && withinBudget;
}

function nearReason(row, maxBudget) {
  const reasons = [];
  const free = Number(row.free_hours ?? 0);
  const est = Number(row.est_hours ?? 0);
  if (free < est) reasons.push('Insufficient free slots');
  if (maxBudget && Number(row.renting_price_per_hour) > Number(maxBudget)) {
    reasons.push('Above budget');
  }
  return reasons.join(' · ') || 'Partial match';
}

function RecommendationCard({ r, exact, reason }) {
  const free = Number(r.free_hours ?? 0);
  const est = Number(r.est_hours ?? 0);
  const hasEnoughHours = free > 0 && free >= est;

  return (
    <article className="rec-card">
      <div className="rec-top">
        <div className="rec-identity-row">
          <EntityImage
            src={r.image_url || r.default_image_url}
            alt={r.model}
            fallbackName={r.type_name || r.model}
            variant="card"
            aspectClass="aspect-[4/3]"
            fit="cover"
            className="rec-thumb"
          />
          <div className="rec-identity">
            <h3 className="rec-model">{r.model}</h3>
            {(r.type_name || r.condition) && (
              <div className="machine-pills-row">
                {r.type_name && <span className="pill-neutral">{r.type_name}</span>}
                {r.condition && <span className="pill-neutral">{r.condition} condition</span>}
              </div>
            )}
            <div className="rec-workshop">
              <span>{r.wname}{r.city ? `, ${r.city}` : ''}</span>
              <Stars rating={r.avg_rating} />
            </div>
          </div>
        </div>
        <div className="rec-status">
          <span className={`match-badge ${exact ? 'exact' : 'near'}`}>
            {exact ? 'Exact Match' : 'Nearest Option'}
          </span>
          {!exact && reason && (
            <span className="caption muted">{reason}</span>
          )}
        </div>
      </div>

      <div className="rec-metrics">
        <div className="rec-metric">
          <span className="rec-metric-label">Available Slots</span>
          <span className="rec-metric-val">
            {hasEnoughHours
              ? `${free} hrs free in your window`
              : `Not enough free hours (${free}h / ${est}h needed)`}
          </span>
        </div>

        <div className="rec-metric">
          <span className="rec-metric-label">Estimated Duration</span>
          <span className="rec-metric-val">~{est} hrs</span>
          {r.units_per_hour != null && (
            <span className="rec-metric-sub">{Number(r.units_per_hour)} units/hr</span>
          )}
        </div>

        <div className="rec-metric">
          <span className="rec-metric-label">Estimated Total Cost</span>
          <span className="rec-metric-val cost">{money(r.est_cost)}</span>
          <span className="rec-metric-sub">{money(r.renting_price_per_hour)} / hr</span>
        </div>
      </div>

      <div className="rec-foot">
        <Link to={`/equipment/${r.eid}`} className="button">
          View &amp; Book Machine
        </Link>
      </div>
    </article>
  );
}

export default function NewRequest({ isModal = false, onSuccess } = {}) {
  const navigate = useNavigate();
  const [purpose, setPurpose] = useState('production');
  const [types] = useLoad('/catalog/equipment-types');
  const [caps] = useLoad('/catalog/capabilities');
  const [capId, setCapId] = useState('');
  const [draft, setDraft] = useState(null);
  const [recs, setRecs] = useState(null);
  const [postError, setPostError] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!isModal) document.title = 'New request | SOUQLY';
  }, [isModal]);

  const switchPurpose = (next) => {
    setPurpose(next);
    setCapId('');
    setRecs(null);
    setDraft(null);
    setPostError('');
  };

  const finish = () => {
    toast.success('Request posted');
    if (onSuccess) onSuccess();
    else navigate('/bo/requests');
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
      finish();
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
      finish();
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
      {!isModal && <PageHead title="New request" />}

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

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <Form
            key={purpose}
            submitLabel={purpose === 'production' ? 'Check Machine Recommendations' : 'Post Request'}
            submitDisabled={purpose === 'equipment' ? !types?.length : !caps?.length}
            onSubmit={submit}
          >
            {purpose === 'equipment' ? (
              <>
                {!types && <p className="muted caption" style={{ margin: 0 }}>Loading machine types…</p>}
                {types && !types.length && (
                  <p className="field-error" style={{ margin: 0 }}>No machine types are available right now.</p>
                )}
                <div className="row">
                  <Field
                    label="Machine type"
                    name="type_id"
                    required
                    options={
                      types?.length
                        ? types.map((t) => [t.type_id, t.type_name])
                        : [['', !types ? 'Loading types…' : 'No machine types available']]
                    }
                  />
                  <Field label="Machine name or model (optional)" name="equipment_name" maxLength={100} />
                </div>
                <div className="row">
                  <Field
                    label="Quantity to produce (optional)"
                    name="quantity"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="e.g. 500 — how many you want to make (used to estimate hours & cost)"
                  />
                  <Field
                    label="Unit (optional)"
                    name="unit"
                    maxLength={20}
                    placeholder="e.g. pieces, mugs, meters, boxes"
                  />
                </div>
              </>
            ) : (
              <>
                {!caps && <p className="muted caption" style={{ margin: 0 }}>Loading available jobs…</p>}
                {caps && !caps.length && (
                  <p className="field-error" style={{ margin: 0 }}>No jobs are available right now.</p>
                )}
                <CapabilitySelector
                  capabilities={caps}
                  capabilityId={capId}
                  onChange={setCapId}
                  required
                />
                <div className="row">
                  <Field
                    label="Quantity to produce"
                    name="quantity"
                    type="number"
                    min="1"
                    step="1"
                    required
                    placeholder="e.g. 500 — how many you want to make (used to estimate hours & cost)"
                  />
                  <Field
                    label="Unit"
                    name="unit"
                    required
                    maxLength={20}
                    placeholder="e.g. pieces, mugs, meters, boxes"
                  />
                </div>
              </>
            )}

            <div className="row">
              <Field label="From" name="desired_start" type="datetime-local" required />
              <Field label="Until" name="desired_end" type="datetime-local" required />
            </div>
            <Field label="Max budget per hour (EGP, optional)" name="max_budget_per_hour" type="number" min="0.01" step="0.01" />
            <Field label="Description (optional)" name="description" textarea />
          </Form>
        </div>

        {purpose === 'production' && !recs && (
          <Empty icon={<GearIcon size={22} />} title="Machine recommendations will appear here" />
        )}

        {purpose === 'production' && recs && (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {exactMatches.length > 0 && (
              <div style={{ display: 'grid', gap: '0.85rem' }}>
                <h2 style={{ margin: 0 }}>Exact matches ({exactMatches.length})</h2>
                <div className="rec-list">
                  {exactMatches.map((r) => (
                    <RecommendationCard key={r.eid} r={r} exact />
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
                <h2 style={{ margin: 0 }}>Nearest options ({nearMatches.length})</h2>
                <div className="rec-list">
                  {nearMatches.map((r) => (
                    <RecommendationCard
                      key={r.eid}
                      r={r}
                      exact={false}
                      reason={nearReason(r, maxBudget)}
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

            <div
              className="card"
              style={{
                margin: 0,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <strong>Need custom workshop offers?</strong>
                <div className="muted caption">Post this job so workshops can send quotes for your window.</div>
              </div>
              <button type="button" disabled={posting} onClick={() => postRequest(draft)}>
                {posting ? 'Posting…' : 'Post as Open Request'}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
