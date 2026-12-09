import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';
import { Field, Form } from '../components/Form.jsx';
import { AuthPage } from '../components/Page.jsx';

const userTypes = [
  ['buyer', 'Buyer: shop from local brands'],
  ['business_owner', 'Business Owner: rent machines, sell products'],
  ['workshop_owner', 'Workshop Owner: rent out your machines'],
];

function Address() {
  return (
    <>
      <Field label="Street" name="street" required />
      <div className="row">
        <Field label="City" name="city" required />
        <Field label="Governorate" name="governorate" required />
      </div>
    </>
  );
}

function toPayload(v) {
  const base = {
    user_type: v.user_type, email: v.email, password: v.password,
    fname: v.fname, lname: v.lname, phone_number: v.phone_number,
  };
  const address = { street: v.street, city: v.city, governorate: v.governorate };
  if (v.user_type === 'buyer') return { ...base, ...address };
  if (v.user_type === 'business_owner') {
    return { ...base, storefront: { brand_name: v.brand_name, description: v.description } };
  }
  return {
    ...base,
    workshop: { wname: v.wname, ...address, open_time: v.open_time, close_time: v.close_time, working_days: v.working_days },
  };
}

export default function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [userType, setUserType] = useState('buyer');
  if (user) return <Navigate to="/" replace />;

  const submit = async (v) => {
    if (v.password !== v.confirm) throw new Error('Passwords do not match');
    await signup(toPayload(v));
    navigate('/');
  };

  return (
    <AuthPage>
      <div className="auth-card wide">
        <h1>Create your account</h1>
        <p className="muted">Join SOUQLY in under a minute.</p>
        <Form submitLabel="Sign up" onSubmit={submit}>
          <Field label="I am a" name="user_type" value={userType} onChange={(e) => setUserType(e.target.value)} options={userTypes} />
          <div className="row">
            <Field label="First name" name="fname" required />
            <Field label="Last name" name="lname" required />
          </div>
          <div className="row">
            <Field label="Email" name="email" type="email" required />
            <Field label="Phone number" name="phone_number" type="tel" />
          </div>
          <div className="row">
            <Field label="Password" name="password" type="password" required minLength={8} />
            <Field label="Confirm password" name="confirm" type="password" required minLength={8} />
          </div>

          {userType === 'buyer' && (<><h3>Delivery address</h3><Address /></>)}
          {userType === 'business_owner' && (
            <>
              <h3>Your first brand</h3>
              <Field label="Brand name" name="brand_name" required />
              <Field label="Description" name="description" />
            </>
          )}
          {userType === 'workshop_owner' && (
            <>
              <h3>Your first workshop</h3>
              <Field label="Workshop name" name="wname" required />
              <Address />
              <div className="row">
                <Field label="Opens at" name="open_time" type="time" defaultValue="09:00" />
                <Field label="Closes at" name="close_time" type="time" defaultValue="17:00" />
              </div>
              <Field label="Working days" name="working_days" defaultValue="Sun-Thu" />
            </>
          )}
        </Form>
        <p>Already have an account? <Link to="/login">Log in</Link></p>
      </div>
    </AuthPage>
  );
}
