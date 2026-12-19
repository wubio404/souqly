import { useId, useState } from 'react';
import { AlertIcon, EyeIcon, EyeOffIcon } from './Icons.jsx';

export function Field({ label, hint, error, options, textarea, type, className = '', id, ...props }) {
  const [revealed, setRevealed] = useState(false);
  const autoId = useId();
  const inputId = id || autoId;
  const isPassword = type === 'password';
  const actualType = isPassword && revealed ? 'text' : type;

  let input = <input id={inputId} type={actualType} aria-invalid={error ? 'true' : undefined} {...props} />;
  if (options) {
    input = (
      <select id={inputId} aria-invalid={error ? 'true' : undefined} {...props}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>{text}</option>
        ))}
      </select>
    );
  }
  if (textarea) {
    input = <textarea id={inputId} rows={3} aria-invalid={error ? 'true' : undefined} {...props} />;
  }

  return (
    <div className={`field ${className}`}>
      <label className="field-label" htmlFor={inputId}>{label}</label>
      {isPassword ? (
        <div className="pw-input-wrap">
          {input}
          <button
            type="button"
            className="icon-btn pw-toggle"
            aria-label={revealed ? 'Hide password' : 'Show password'}
            onClick={() => setRevealed((v) => !v)}
          >
            {revealed ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
          </button>
        </div>
      ) : (
        input
      )}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

function fieldLabel(el) {
  const raw = el.labels?.[0]?.textContent || el.getAttribute('aria-label') || el.name || 'This field';
  return raw.replace(/\s*\*\s*$/, '').trim();
}

export function Form({ onSubmit, submitLabel, submitClass = '', submitDisabled = false, children }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setError('');

    const formEl = e.currentTarget;
    for (const el of formEl.elements) {
      if (el.disabled || !el.required) continue;
      const lbl = fieldLabel(el);
      if (el.tagName === 'SELECT') {
        if (!el.options.length) {
          setError(`No options available for ${lbl}`);
          el.focus?.();
          return;
        }
        if (!el.value) {
          setError(`Please choose ${lbl}`);
          el.focus?.();
          return;
        }
      } else if (el.type === 'password') {
        if (!el.value || !el.value.trim()) {
          setError(!el.value ? `${lbl} is required` : `${lbl} cannot be only spaces`);
          el.focus?.();
          return;
        }
      } else if (el.type !== 'checkbox' && el.type !== 'radio' && !el.value.trim()) {
        setError(`${lbl} is required`);
        el.focus?.();
        return;
      }
    }

    setBusy(true);
    try {
      await onSubmit(Object.fromEntries(new FormData(formEl)), formEl);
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
      <button className={submitClass} disabled={busy || submitDisabled}>
        {busy ? 'Please wait…' : submitLabel}
      </button>
    </form>
  );
}
