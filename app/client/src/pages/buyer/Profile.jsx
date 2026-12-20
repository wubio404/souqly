import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../auth.jsx';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, CheckIcon } from '../../components/Icons.jsx';
import { PageHead } from '../../components/Page.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { useLoad } from '../../util.js';

export default function Profile() {
  useTitle('Account & Address');
  const { user, refresh } = useAuth();
  const [p, load, error] = useLoad('/buyer/profile');
  const [done, setDone] = useState(false);

  const submit = async (v) => {
    setDone(false);
    await api.put('/buyer/profile', {
      fname: v.fname.trim(),
      lname: v.lname.trim(),
      phone_number: v.phone_number.trim(),
      street: v.street.trim(),
      city: v.city.trim(),
      governorate: v.governorate.trim(),
    });
    setDone(true);
    toast.success('Account details saved');
    load();
    refresh();
  };

  return (
    <section className="centered-form-page">
      <PageHead title="Account & Address" />
      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}
      {!p && !error && <div className="skeleton" style={{ height: 280 }} />}
      {p && (
        <>
          {done && (
            <div className="alert-success" role="status">
              <CheckIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Account details saved.</span>
            </div>
          )}
          <div className="card" style={{ display: 'grid', gap: '1.15rem' }}>
            {user?.email && (
              <div
                style={{
                  paddingBottom: '1rem',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <span className="muted caption">Email</span>
                <div className="mono caption">{user.email}</div>
              </div>
            )}

            <Form submitLabel="Save changes" onSubmit={submit}>
              <div className="row">
                <Field label="First name" name="fname" required defaultValue={p.fname} />
                <Field label="Last name" name="lname" required defaultValue={p.lname} />
              </div>
              <Field label="Phone number" name="phone_number" type="tel" required defaultValue={p.phone_number ?? ''} />
              <Field label="Street" name="street" required defaultValue={p.street} />
              <div className="row">
                <Field label="City" name="city" required defaultValue={p.city} />
                <Field label="Governorate" name="governorate" required defaultValue={p.governorate} />
              </div>
            </Form>

            <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.35rem', borderTop: '1px solid var(--border)' }}>
              <Link to="/account/password" className="button secondary">
                Change password
              </Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
