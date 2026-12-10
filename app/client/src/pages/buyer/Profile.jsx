import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, CheckIcon } from '../../components/Icons.jsx';
import { PageHead } from '../../components/Page.jsx';
import useTitle from '../../useTitle.js';
import { useLoad } from '../../util.js';

export default function Profile() {
  useTitle('My delivery address');
  const [p, , error] = useLoad('/buyer/profile');
  const [done, setDone] = useState(false);

  const submit = async (v) => {
    setDone(false);
    await api.put('/buyer/profile', v);
    setDone(true);
  };

  return (
    <section>
      <PageHead title="My delivery address" sub="Your orders are delivered here." />
      {error && (
        <div className="alert-error narrow" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}
      {!p && !error && <div className="skeleton narrow" style={{ height: 240 }} />}
      {p && (
        <>
          {done && (
            <div className="alert-success narrow" role="status">
              <CheckIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Address saved.</span>
            </div>
          )}
          <div className="card narrow">
            <Form submitLabel="Save" onSubmit={submit}>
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
