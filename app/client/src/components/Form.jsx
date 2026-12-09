import { useState } from 'react';

export function Field({ label, options, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      {options ? (
        <select {...props}>
          {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      ) : (
        <input {...props} />
      )}
    </label>
  );
}

// Wraps a submit handler with busy/error state. onSubmit receives the form values as an object.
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
