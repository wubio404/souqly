import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../auth.jsx';
import { Field } from '../components/Form.jsx';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon, GearIcon, ShieldIcon, StoreIcon, UserIcon } from '../components/Icons.jsx';
import { AuthPage } from '../components/Page.jsx';
import { toast } from '../toast.js';
import useTitle from '../useTitle.js';

const ROLES = [
  {
    key: 'buyer',
    title: 'I want to shop',
    line: 'Buy from local makers. One cart, many brands.',
    icon: <UserIcon size={20} />,
  },
  {
    key: 'business_owner',
    title: 'I run a brand',
    line: 'Rent machines by the hour, make your products, sell them in your own storefront.',
    icon: <StoreIcon size={20} />,
  },
  {
    key: 'workshop_owner',
    title: 'I have machines',
    line: 'List your machines, publish free hours, get booked by brands.',
    icon: <GearIcon size={20} />,
  },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatWorkingDays(selected) {
  const ordered = DAYS.filter((d) => selected.includes(d));
  if (!ordered.length) return '';
  const indices = ordered.map((d) => DAYS.indexOf(d));
  const contiguous = indices.every((idx, i) => i === 0 || idx === indices[i - 1] + 1);
  if (contiguous && ordered.length >= 2) {
    return `${ordered[0]}-${ordered[ordered.length - 1]}`;
  }
  return ordered.join(', ');
}

function toPayload(v) {
  const base = {
    user_type: v.user_type,
    email: v.email,
    password: v.password,
    fname: v.fname,
    lname: v.lname,
    phone_number: v.phone_number,
  };
  const address = { street: v.street, city: v.city, governorate: v.governorate };
  if (v.user_type === 'buyer') return { ...base, ...address };
  if (v.user_type === 'business_owner') {
    return { ...base, storefront: { brand_name: v.brand_name, description: v.description } };
  }
  return {
    ...base,
    workshop: {
      wname: v.wname,
      ...address,
      open_time: v.open_time,
      close_time: v.close_time,
      working_days: formatWorkingDays(v.working_days),
    },
  };
}

export default function Signup() {
  useTitle('Create account');
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const preType = params.get('type');
  const validInitial = ['buyer', 'business_owner', 'workshop_owner'].includes(preType) ? preType : '';

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [values, setValues] = useState({
    user_type: validInitial,
    fname: '',
    lname: '',
    email: '',
    phone_number: '',
    password: '',
    confirm: '',
    street: '',
    city: '',
    governorate: '',
    brand_name: '',
    description: '',
    wname: '',
    open_time: '09:00',
    close_time: '17:00',
    working_days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'],
  });

  if (user) return <Navigate to="/" replace />;

  const isBuyer = values.user_type === 'buyer';
  const totalSteps = isBuyer ? 2 : 3;
  const stepLabels = isBuyer
    ? ['Account type', 'Your details']
    : [
        'Account type',
        'Your details',
        values.user_type === 'business_owner' ? 'First brand' : 'First workshop',
      ];

  const setField = (name) => (e) => {
    setError('');
    setValues((prev) => ({ ...prev, [name]: e.target.value }));
  };

  const toggleDay = (day) => {
    setError('');
    setValues((prev) => {
      const exists = prev.working_days.includes(day);
      const next = exists
        ? prev.working_days.filter((d) => d !== day)
        : [...prev.working_days, day];
      return { ...prev, working_days: next };
    });
  };

  const submitAll = async () => {
    setError('');
    setBusy(true);
    try {
      await signup(toPayload(values));
      if (values.user_type === 'buyer') {
        toast.success(`Welcome, ${values.fname}. Your delivery address is saved.`);
        navigate('/brands');
      } else if (values.user_type === 'business_owner') {
        toast.success(`${values.brand_name} is ready. Add your first product.`);
        navigate('/bo/brands');
      } else {
        toast.success(`${values.wname} is ready. Add your first machine.`);
        navigate('/wo/equipment');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setError('');
    if (values.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (values.password !== values.confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (isBuyer) {
      await submitAll();
    } else {
      setStep(3);
    }
  };

  const handleStep3Submit = async (e) => {
    e.preventDefault();
    setError('');
    if (values.user_type === 'workshop_owner' && !values.working_days.length) {
      setError('Select at least one working day.');
      return;
    }
    await submitAll();
  };

  return (
    <AuthPage wide>
      <div className="auth-box">
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Join SOUQLY in under a minute.</p>

        <div className="wizard-steps" aria-label="Signup progress">
          {stepLabels.map((label, idx) => {
            const num = idx + 1;
            const status = num < step ? 'done' : num === step ? 'current' : '';
            return (
              <div key={label} style={{ display: 'contents' }}>
                <div className={`wizard-step ${status}`}>
                  <span className="wizard-num">
                    {num < step ? <CheckIcon size={13} /> : num}
                  </span>
                  <span>{label}</span>
                </div>
                {idx < totalSteps - 1 && <span className="wizard-sep" aria-hidden="true" />}
              </div>
            );
          })}
        </div>

        {step === 1 && (
          <div>
            <div className="role-select-grid">
              {ROLES.map((r) => {
                const selected = values.user_type === r.key;
                return (
                  <button
                    key={r.key}
                    type="button"
                    aria-pressed={selected}
                    className={`role-select-card ${r.key} ${selected ? 'selected' : ''}`}
                    onClick={() => {
                      setError('');
                      setValues((prev) => ({ ...prev, user_type: r.key }));
                    }}
                  >
                    <div className={`role-badge-icon ${r.key}`}>{r.icon}</div>
                    {selected && (
                      <span className="role-check-badge" aria-hidden="true">
                        <CheckIcon size={13} />
                      </span>
                    )}
                    <div>
                      <h3 style={{ margin: '0 0 0.25rem' }}>{r.title}</h3>
                      <p className="muted caption" style={{ margin: 0 }}>{r.line}</p>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                disabled
                aria-disabled="true"
                className="role-select-card admin-invite"
              >
                <div className="role-badge-icon admin">
                  <ShieldIcon size={20} />
                </div>
                <div>
                  <h3 style={{ margin: '0 0 0.25rem' }}>Admin</h3>
                  <p className="muted caption" style={{ margin: 0 }}>
                    Admin — by invitation only from an existing administrator.
                  </p>
                </div>
              </button>
            </div>

            <div className="wizard-foot">
              <span className="caption muted">
                Already have an account? <Link to="/login">Log in</Link>
              </span>
              <button
                type="button"
                disabled={!values.user_type}
                onClick={() => setStep(2)}
              >
                Continue <ArrowRightIcon size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <form className="form" onSubmit={handleStep2Submit}>
            <div className="row">
              <Field label="First name" name="fname" value={values.fname} onChange={setField('fname')} required autoFocus />
              <Field label="Last name" name="lname" value={values.lname} onChange={setField('lname')} required />
            </div>
            <div className="row">
              <Field label="Email" name="email" type="email" value={values.email} onChange={setField('email')} required />
              <Field label="Phone number (optional)" name="phone_number" type="tel" value={values.phone_number} onChange={setField('phone_number')} />
            </div>
            <div className="row">
              <Field
                label="Password"
                name="password"
                type="password"
                hint="Minimum 8 characters"
                value={values.password}
                onChange={setField('password')}
                required
                minLength={8}
              />
              <Field
                label="Confirm password"
                name="confirm"
                type="password"
                value={values.confirm}
                onChange={setField('confirm')}
                required
                minLength={8}
              />
            </div>

            {isBuyer && (
              <>
                <h3 className="wizard-subhead">Delivery address</h3>
                <Field label="Street" name="street" value={values.street} onChange={setField('street')} required />
                <div className="row">
                  <Field label="City" name="city" value={values.city} onChange={setField('city')} required />
                  <Field label="Governorate" name="governorate" value={values.governorate} onChange={setField('governorate')} required />
                </div>
              </>
            )}

            {error && (
              <div className="alert-error" role="alert">
                <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="wizard-foot">
              <button type="button" className="secondary" onClick={() => { setError(''); setStep(1); }}>
                <ArrowLeftIcon size={16} /> Back
              </button>
              <button type="submit" disabled={busy}>
                {isBuyer ? (busy ? 'Creating account…' : 'Create account') : <>Continue <ArrowRightIcon size={16} /></>}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form className="form" onSubmit={handleStep3Submit}>
            {values.user_type === 'business_owner' ? (
              <>
                <h3 style={{ margin: 0 }}>Your first brand</h3>
                <p className="muted caption" style={{ margin: 0 }}>
                  Every brand owner starts with one storefront and can add more later.
                </p>
                <Field
                  label="Brand name"
                  name="brand_name"
                  value={values.brand_name}
                  onChange={setField('brand_name')}
                  required
                  autoFocus
                />
                <Field
                  label="Description (optional)"
                  name="description"
                  textarea
                  value={values.description}
                  onChange={setField('description')}
                />
              </>
            ) : (
              <>
                <h3 style={{ margin: 0 }}>Your first workshop</h3>
                <Field
                  label="Workshop name"
                  name="wname"
                  value={values.wname}
                  onChange={setField('wname')}
                  required
                  autoFocus
                />
                <Field label="Street" name="street" value={values.street} onChange={setField('street')} required />
                <div className="row">
                  <Field label="City" name="city" value={values.city} onChange={setField('city')} required />
                  <Field label="Governorate" name="governorate" value={values.governorate} onChange={setField('governorate')} required />
                </div>
                <div className="row">
                  <Field label="Opens at" name="open_time" type="time" value={values.open_time} onChange={setField('open_time')} required />
                  <Field label="Closes at" name="close_time" type="time" value={values.close_time} onChange={setField('close_time')} required />
                </div>
                <div className="field">
                  <span className="field-label">Working days</span>
                  <div className="days-pills" role="group" aria-label="Working days">
                    {DAYS.map((day) => {
                      const on = values.working_days.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          aria-pressed={on}
                          className={`day-pill ${on ? 'on' : ''}`}
                          onClick={() => toggleDay(day)}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                  <span className="field-hint">
                    Saved as: {formatWorkingDays(values.working_days) || 'None selected'}
                  </span>
                </div>
              </>
            )}

            {error && (
              <div className="alert-error" role="alert">
                <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <div className="wizard-foot">
              <button type="button" className="secondary" onClick={() => { setError(''); setStep(2); }}>
                <ArrowLeftIcon size={16} /> Back
              </button>
              <button type="submit" disabled={busy}>
                {busy ? 'Creating account…' : 'Create account'}
              </button>
            </div>
          </form>
        )}
      </div>
    </AuthPage>
  );
}
