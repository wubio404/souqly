import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';

export default function CreateAdmin() {
  const [created, setCreated] = useState('');

  const submit = async (v, form) => {
    const admin = await api.post('/admin/admins', v);
    form.reset();
    setCreated(admin.email);
  };

  return (
    <section className="narrow">
      <h1>Create admin</h1>
      {created && <p className="success">Admin “{created}” created.</p>}
      <Form submitLabel="Create admin" onSubmit={submit}>
        <div className="row">
          <Field label="First name" name="fname" required />
          <Field label="Last name" name="lname" required />
        </div>
        <Field label="Email" name="email" type="email" required />
        <Field label="Temporary password" name="password" type="password" required minLength={8} />
      </Form>
    </section>
  );
}
