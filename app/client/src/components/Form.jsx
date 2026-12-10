import { useState } from 'react';
import { AlertIcon, EyeIcon, EyeOffIcon } from './Icons.jsx';

export function Field({ label, hint, error, options, textarea, type, className = '', ...props }) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const actualType = isPassword && revealed ? 'text' : type;

  let input = <input type={actualType} aria-invalid={error ? 'true' : undefined} {...props} />;
  if (options) {
    input = (
      <select aria-invalid={error ? 'true' : undefined} {...props}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>{text}</option>
        ))}
      </select>
    );
  }
  if (textarea) {
    input = <textarea rows={3} aria-invalid={error ? 'true' : undefined} {...props} />;
  }

  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      {isPassword ? (
        <span className="input-password-wrap">
          {input}
          <button
            type="button"
            className="icon-btn password-toggle"
            aria-label={revealed ? 'Hide password' : 'Show password'}
            onClick={() => setRevealed((v) => !v)}
          >
            {revealed ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
          </button>
        </span>
      ) : (
        input
      )}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function Form({ onSubmit, submitLabel, submitClass = '', children }) {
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
      {error && (
        <div className="alert-error" role="alert">
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}
      <button className={submitClass} disabled={busy}>
        {busy ? 'Please wait…' : submitLabel}
      </button>
    </form>
  );
}
