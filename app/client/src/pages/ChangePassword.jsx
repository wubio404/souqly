import { useState } from 'react';
import { api } from '../api.js';
import { Field, Form } from '../components/Form.jsx';
import { CheckIcon } from '../components/Icons.jsx';
import { PageHead } from '../components/Page.jsx';
import useTitle from '../useTitle.js';

export default function ChangePassword() {
  useTitle('Change password');
  const [done, setDone] = useState(false);

  const submit = async (v, form) => {
    if (v.new_password !== v.confirm) throw new Error('Passwords do not match');
    await api.post('/auth/change-password', { current_password: v.current_password, new_password: v.new_password });
    form.reset();
    setDone(true);
  };

  return (
    <section className="centered-form-page">
      <PageHead title="Change password" />
      {done && (
        <div className="alert-success" role="status">
          <CheckIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Password updated.</span>
        </div>
      )}
      <div className="card">
        <Form submitLabel="Update password" onSubmit={submit}>
          <Field label="Current password" name="current_password" type="password" required />
          <Field label="New password" name="new_password" type="password" required minLength={8} hint="Min. 8 characters" />
          <Field label="Confirm new password" name="confirm" type="password" required minLength={8} />
        </Form>
      </div>
    </section>
  );
}
