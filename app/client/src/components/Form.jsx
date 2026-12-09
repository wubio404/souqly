import { useState } from 'react';

export function Field({ label, options, textarea, ...props }) {
  let input = <input {...props} />;
  if (options) {
    input = (
      <select {...props}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    );
  }
  if (textarea) input = <textarea rows={3} {...props} />;
  return (
    <label className="field">
      <span>{label}</span>
      {input}
    </label>
  );
}

export function Form({ onSubmit, submitLabel, children }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSubmit(Object.fromEntries(new FormData(e.currentTarget)), e.currentTarget);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={handle}>
      {children}
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : submitLabel}</button>
    </form>
  );
}
