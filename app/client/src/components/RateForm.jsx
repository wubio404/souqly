import { useRef, useState } from 'react';
import { api } from '../api.js';
import { toast } from '../toast.js';
import { Field } from './Form.jsx';
import { AlertIcon, StarIcon } from './Icons.jsx';
import { Modal } from './Page.jsx';

const labels = ['', 'Bad', 'Poor', 'Okay', 'Good', 'Excellent'];

export default function RateForm({ path, label = 'Rate', onDone }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const starRefs = useRef([]);

  const close = () => {
    if (busy) return;
    setOpen(false);
    setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const cleanComment = comment.trim();
      await api.post(path, { rating, ...(cleanComment ? { comment: cleanComment } : {}) });
      toast.success('Rating submitted');
      setOpen(false);
      setComment('');
      setRating(5);
      onDone?.();
    } catch (err) {
      setError(err.message || 'Failed to submit rating');
    } finally {
      setBusy(false);
    }
  };

  const onStarKey = (e, n) => {
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(5, n + 1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(1, n - 1);
    if (next !== null) {
      e.preventDefault();
      setRating(next);
      starRefs.current[next - 1]?.focus();
    }
  };

  return (
    <>
      <button
        type="button"
        className="secondary small"
        onClick={() => {
          setError('');
          setOpen(true);
        }}
      >
        <StarIcon size={14} filled className="star-on" /> {label}
      </button>
      {open && (
        <Modal title={label} className="rate-modal-box" onClose={close}>
          <form className="form" onSubmit={submit}>
            <div className="field">
              <span className="field-label">Rating</span>
              <div className="star-picker" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    ref={(el) => { starRefs.current[n - 1] = el; }}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} ${n === 1 ? 'star' : 'stars'} — ${labels[n]}`}
                    tabIndex={rating === n ? 0 : -1}
                    className={`star-pick-btn ${n <= rating ? 'on' : ''}`}
                    onClick={() => setRating(n)}
                    onKeyDown={(e) => onStarKey(e, n)}
                  >
                    <StarIcon size={24} filled={n <= rating} />
                  </button>
                ))}
                <span className="muted caption" style={{ marginLeft: '0.4rem' }}>
                  {rating} · {labels[rating]}
                </span>
              </div>
            </div>
            <Field
              label="Comment"
              name="comment"
              textarea
              placeholder="Share your experience (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            {error && (
              <div className="alert-error" role="alert">
                <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}
            <div className="actions">
              <button type="button" className="secondary" onClick={close} disabled={busy}>
                Cancel
              </button>
              <button type="submit" disabled={busy}>
                {busy ? 'Please wait…' : 'Submit rating'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
