import { useState } from 'react';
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
  const { user } = useAuth();
  const [p, load, error] = useLoad('/buyer/profile');
  const [done, setDone] = useState(false);

  const submit = async (v) => {
    setDone(false);
    const phone = v.phone_number?.trim();
    await api.put('/buyer/profile', {
      ...(phone ? { phone_number: phone } : {}),
      street: v.street.trim(),
      city: v.city.trim(),
      governorate: v.governorate.trim(),
    });
    setDone(true);
    toast.success('Account details saved');
    load();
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
          <div className="card">
            <div
              style={{
                display: 'grid',
                gap: '0.35rem',
                paddingBottom: '1rem',
                marginBottom: '1.1rem',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div>
                <span className="muted caption">Name</span>
                <div><strong>{p.fname} {p.lname}</strong></div>
              </div>
              {user?.email && (
                <div>
                  <span className="muted caption">Email</span>
                  <div className="mono caption">{user.email}</div>
                </div>
              )}
            </div>

            <Form submitLabel="Save changes" onSubmit={submit}>
              <Field label="Phone number" name="phone_number" type="tel" defaultValue={p.phone_number ?? ''} />
              <Field label="Street" name="street" required defaultValue={p.street} />
              <div className="row">
                <Field label="City" name="city" required defaultValue={p.city} />
                <Field label="Governorate" name="governorate" required defaultValue={p.governorate} />
              </div>
            </Form>
          </div>
        </>
      )}
    </section>
  );
}
