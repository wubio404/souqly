import { useEffect, useState } from 'react';
import { toast } from '../toast.js';
import { AlertIcon, CheckIcon, CloseIcon } from './Icons.jsx';

export default function Toaster() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const timers = new Map();
    const unsub = toast.subscribe((item) => {
      setItems((prev) => [...prev, item]);
      const id = setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== item.id));
        timers.delete(item.id);
      }, 5000);
      timers.set(item.id, id);
    });
    return () => {
      unsub();
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  const dismiss = (id) => setItems((prev) => prev.filter((x) => x.id !== id));

  if (!items.length) return null;

  return (
    <div className="toaster" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`toast ${t.type}`} role="status">
          <span className="toast-icon">
            {t.type === 'error' ? <AlertIcon size={18} /> : <CheckIcon size={18} />}
          </span>
          <div className="toast-body">{t.message}</div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Dismiss notification"
            onClick={() => dismiss(t.id)}
          >
            <CloseIcon size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
