import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';
import { Field, Form } from '../components/Form.jsx';
import { AuthPage } from '../components/Page.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  if (user) return <Navigate to="/" replace />;

  return (
    <AuthPage>
      <div className="auth-card">
        <h1>Welcome back</h1>
        <p className="muted">Log in to your SOUQLY account.</p>
        <Form submitLabel="Log in" onSubmit={async (v) => { await login(v.email, v.password); navigate('/'); }}>
          <Field label="Email" name="email" type="email" required autoFocus />
          <Field label="Password" name="password" type="password" required />
        </Form>
        <p>New here? <Link to="/signup">Create an account</Link></p>
        <p>Just looking? <Link to="/brands">Browse brands</Link></p>
      </div>
    </AuthPage>
  );
}
