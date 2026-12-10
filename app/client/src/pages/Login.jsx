import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';
import { Field, Form } from '../components/Form.jsx';
import { AuthPage } from '../components/Page.jsx';
import useTitle from '../useTitle.js';

export default function Login() {
  useTitle('Log in');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  if (user) return <Navigate to="/" replace />;

  return (
    <AuthPage>
      <div className="auth-box">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Log in to your SOUQLY account.</p>
        <Form
          submitLabel="Log in"
          submitClass="full-width"
          onSubmit={async (v) => {
            await login(v.email, v.password);
            navigate('/');
          }}
        >
          <Field label="Email" name="email" type="email" required autoFocus autoComplete="email" />
          <Field label="Password" name="password" type="password" required autoComplete="current-password" />
        </Form>
        <hr className="auth-divider" />
        <div className="auth-links">
          <span>
            New here? <Link to="/signup">Create an account</Link>
          </span>
          <span>
            Just looking? <Link to="/brands">Browse the shop</Link>
          </span>
        </div>
      </div>
    </AuthPage>
  );
}
