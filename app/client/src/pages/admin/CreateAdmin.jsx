import { useState } from 'react';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { CheckIcon } from '../../components/Icons.jsx';
import { PageHead } from '../../components/Page.jsx';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';

export default function CreateAdmin() {
  useTitle('Create admin');
  const [created, setCreated] = useState('');

  const submit = async (v, form) => {
    const admin = await api.post('/admin/admins', v);
    form.reset();
    setCreated(admin.email);
    toast.success(`Admin “${admin.email}” created`);
  };

  return (
    <section>
      <PageHead title="Create admin" sub="The new admin can change this password after logging in." />
      {created && (
        <div className="alert-success narrow" role="status">
          <CheckIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Admin “{created}” created.</span>
        </div>
      )}
      <div className="admin-card narrow">
        <Form submitLabel="Create admin" onSubmit={submit}>
          <div className="row">
            <Field label="First name" name="fname" required />
            <Field label="Last name" name="lname" required />
          </div>
          <Field label="Email" name="email" type="email" required />
          <Field
            label="Temporary password"
            name="password"
            type="password"
            required
            minLength={8}
            hint="Minimum 8 characters."
          />
        </Form>
      </div>
    </section>
  );
}
