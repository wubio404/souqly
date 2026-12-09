import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';
import { Field, Form } from '../components/Form.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="auth-card">
      <h1>SOUQLY</h1>
      <p className="muted">Make it, rent it, sell it.</p>
      <Form submitLabel="Log in" onSubmit={async (v) => { await login(v.email, v.password); navigate('/'); }}>
        <Field label="Email" name="email" type="email" required autoFocus />
        <Field label="Password" name="password" type="password" required />
      </Form>
      <p>New here? <Link to="/signup">Create an account</Link> or <Link to="/brands">browse brands</Link></p>
    </div>
  );
}
