import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { CheckIcon } from '../../components/Icons.jsx';
import { PageHead } from '../../components/Page.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';

export default function Profile() {
  useTitle('Account');
  const { user, refresh } = useAuth();
  const [saved, setSaved] = useState(false);

  const saveAccount = async (v) => {
    setSaved(false);
    await api.put('/auth/profile', {
      fname: v.fname.trim(),
      lname: v.lname.trim(),
      phone_number: v.phone_number?.trim() || '',
    });
    setSaved(true);
    toast.success('Account details saved');
    refresh();
  };

  return (
    <section className="centered-form-page">
      <PageHead title="Account" />

      {saved && (
        <div className="alert-success" role="status">
          <CheckIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Account details saved.</span>
        </div>
      )}

      <div className="card" style={{ display: 'grid', gap: '1.15rem' }}>
        <div>
          <span className="muted caption">Email</span>
          <div className="num caption">{user.email}</div>
        </div>

        <Form submitLabel="Save changes" onSubmit={saveAccount}>
          <div className="row">
            <Field label="First name" name="fname" required defaultValue={user.fname} />
            <Field label="Last name" name="lname" required defaultValue={user.lname} />
          </div>
          <Field label="Phone number (optional)" name="phone_number" type="tel" defaultValue={user.phone_number ?? ''} />
        </Form>

        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.35rem', borderTop: '1px solid var(--border)' }}>
          <Link to="/account/password" className="button secondary">
            Change password
          </Link>
        </div>
      </div>
    </section>
  );
}
