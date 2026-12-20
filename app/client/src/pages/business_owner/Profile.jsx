import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { CheckIcon, ShieldIcon } from '../../components/Icons.jsx';
import { PageHead } from '../../components/Page.jsx';
import Stars from '../../components/Stars.jsx';
import { trustTier } from '../../components/TrustScore.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { day, useLoad } from '../../util.js';

export default function Profile() {
  useTitle('Account & Trust score');
  const { user, refresh } = useAuth();
  const [profile, load] = useLoad('/bo/profile');
  const [saved, setSaved] = useState(false);
  useRefreshOnFocus(load);

  const trustScore = profile?.trust_score ?? user?.trust_score ?? null;
  const tier = trustTier(trustScore);

  const saveAccount = async (v) => {
    setSaved(false);
    await api.put('/auth/profile', {
      fname: v.fname.trim(),
      lname: v.lname.trim(),
      phone_number: v.phone_number.trim(),
    });
    setSaved(true);
    toast.success('Account details saved');
    refresh();
  };

  return (
    <section className="centered-form-page">
      <PageHead title="Account & Trust score" />

      {saved && (
        <div className="alert-success" role="status">
          <CheckIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Account details saved.</span>
        </div>
      )}

      <div className="card" style={{ display: 'grid', gap: '1.15rem' }}>
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div>
            <span className="muted caption">Email</span>
            <div className="num caption">{user.email}</div>
          </div>
          <Form submitLabel="Save changes" onSubmit={saveAccount}>
            <div className="row">
              <Field label="First name" name="fname" required defaultValue={user.fname} />
              <Field label="Last name" name="lname" required defaultValue={user.lname} />
            </div>
            <Field label="Phone number" name="phone_number" type="tel" required defaultValue={user.phone_number ?? ''} />
          </Form>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'grid', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldIcon size={18} />
            <h2 style={{ margin: 0, fontSize: '1.18rem' }}>Trust score</h2>
          </div>

          {trustScore != null ? (
            <div className={`trust-score-box ${tier.tone}`}>
              <div style={{ display: 'grid', gap: '0.45rem', flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <div className="trust-score-num">{trustScore} / 100</div>
                  <span className={`trust-badge ${tier.tone}`}>{tier.label}</span>
                </div>
                <span className="muted caption">
                  Visible to workshops when you book machines or post job requests.
                </span>
                {profile && (
                  <div className="stat-pills-row" style={{ marginTop: '0.25rem' }}>
                    <span className="stat-pill"><strong>{profile.completed ?? 0}</strong> completed bookings</span>
                    <span className="stat-pill"><strong>{profile.avg_rating ?? '—'}</strong> avg rating</span>
                    <span className="stat-pill"><strong>{profile.upheld_complaints ?? 0}</strong> upheld complaints</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="skeleton" style={{ height: 76 }} />
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'grid', gap: '0.75rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.18rem' }}>
            Reviews from workshops ({profile?.reviews?.length || 0})
          </h2>
          {profile?.reviews?.length > 0 ? (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {profile.reviews.map((r) => (
                <div key={r.review_id} className="review-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>{r.reviewer_name}</strong>
                    <span className="muted caption mono">{day(r.created_at)}</span>
                  </div>
                  <div className="muted caption" style={{ margin: '0.15rem 0 0.25rem' }}>
                    {r.model} · {r.wname}
                  </div>
                  <Stars rating={r.rating} />
                  <p className="caption" style={{ margin: '0.35rem 0 0' }}>
                    {r.comment || 'No written comment.'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted caption" style={{ margin: 0 }}>No workshop reviews yet.</p>
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'grid', gap: '0.75rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.18rem' }}>
            Complaints ({profile?.complaints?.length || 0})
          </h2>
          {profile?.complaints?.length > 0 ? (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {profile.complaints.map((c) => (
                <div key={c.complaint_id} className="review-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>{c.type.replaceAll('_', ' ')}</strong>
                    <span className={`badge ${c.status}`}>{c.status}</span>
                  </div>
                  <div className="muted caption" style={{ margin: '0.15rem 0 0.35rem' }}>
                    Filed by {c.filed_by} ({c.model} · {c.wname}) on {day(c.filed_at)}
                  </div>
                  <p className="caption" style={{ margin: 0 }}>{c.description}</p>
                  {(c.action_taken || c.resolution_note) && (
                    <p className="muted caption" style={{ margin: '0.35rem 0 0' }}>
                      {c.action_taken && <><strong>Action:</strong> {c.action_taken}. </>}
                      {c.resolution_note && <><strong>Note:</strong> {c.resolution_note}</>}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="muted caption" style={{ margin: 0 }}>No complaints filed against your account.</p>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.35rem' }}>
          <Link to="/account/password" className="button secondary">
            Change password
          </Link>
        </div>
      </div>
    </section>
  );
}
