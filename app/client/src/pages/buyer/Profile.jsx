import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { useLoad } from '../../util.js';

export default function Profile() {
  const [p] = useLoad('/buyer/profile');
  const [done, setDone] = useState(false);
  if (!p) return null;

  const submit = async (v) => {
    await api.put('/buyer/profile', v);
    setDone(true);
  };

  return (
    <section className="narrow">
      <h1>My delivery address</h1>
      {done && <p className="success">Address saved.</p>}
      <Form submitLabel="Save" onSubmit={submit}>
        <Field label="Phone number" name="phone_number" type="tel" defaultValue={p.phone_number ?? ''} />
        <Field label="Street" name="street" required defaultValue={p.street} />
        <div className="row">
          <Field label="City" name="city" required defaultValue={p.city} />
          <Field label="Governorate" name="governorate" required defaultValue={p.governorate} />
        </div>
      </Form>
    </section>
  );
}
