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
    const phone = v.phone_number?.trim();
    const admin = await api.post('/admin/admins', {
      fname: v.fname.trim(),
      lname: v.lname.trim(),
      email: v.email.trim(),
      password: v.password,
      ...(phone ? { phone_number: phone } : {}),
    });
    form.reset();
    setCreated(admin.email);
    toast.success(`Admin “${admin.email}” created`);
  };

  return (
    <section className="centered-form-page">
      <PageHead title="Create admin" />
      {created && (
        <div className="alert-success" role="status">
          <CheckIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Admin “{created}” created.</span>
        </div>
      )}
      <div className="admin-card">
        <Form submitLabel="Create admin" onSubmit={submit}>
          <div className="row">
            <Field label="First name" name="fname" required />
            <Field label="Last name" name="lname" required />
          </div>
          <div className="row">
            <Field label="Email" name="email" type="email" required />
            <Field label="Phone number (optional)" name="phone_number" type="tel" />
          </div>
          <Field
            label="Temporary password"
            name="password"
            type="password"
            required
            minLength={8}
            hint="Min. 8 characters"
          />
        </Form>
      </div>
    </section>
  );
}
