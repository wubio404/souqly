import { Link } from 'react-router';
import { useAuth } from '../../auth.jsx';
import { ShieldIcon } from '../../components/Icons.jsx';
import { PageHead } from '../../components/Page.jsx';
import useTitle from '../../useTitle.js';

export default function Profile() {
  useTitle('Account & Trust score');
  const { user } = useAuth();
  const hasTrustScore = user?.trust_score != null;

  return (
    <section className="centered-form-page">
      <PageHead title="Account & Trust score" />

      <div className="card" style={{ display: 'grid', gap: '1.15rem' }}>
        <div style={{ display: 'grid', gap: '0.65rem' }}>
          <div>
            <span className="muted caption">Name</span>
            <div><strong>{user.fname} {user.lname}</strong></div>
          </div>
          <div>
            <span className="muted caption">Email</span>
            <div className="num caption">{user.email}</div>
          </div>
          <div>
            <span className="muted caption">Phone number</span>
            <div className="num caption">{user.phone_number || '—'}</div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'grid', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldIcon size={18} />
            <h2 style={{ margin: 0, fontSize: '1.18rem' }}>Trust score</h2>
          </div>

          {hasTrustScore ? (
            <div className="trust-score-box">
              <div>
                <div className="trust-score-num">{user.trust_score} / 100</div>
                <span className="muted caption">
                  Visible to workshops when you book machines or post job requests.
                </span>
              </div>
            </div>
          ) : (
            <div className="alert-info" role="status" style={{ marginBottom: 0 }}>
              <span>
                Trust score endpoint pending backend — `/api/auth/me` and `/api/bo/*` do not expose `trust_score` yet.
              </span>
            </div>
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
