import { useRef, useState } from 'react';
import { api } from '../api.js';
import { toast } from '../toast.js';
import { Field } from './Form.jsx';
import { AlertIcon, StarIcon } from './Icons.jsx';
import { Modal } from './Page.jsx';

const labels = ['', 'Bad', 'Poor', 'Okay', 'Good', 'Excellent'];

// With `existing` ({rating, comment}) it edits or deletes that rating instead of adding one.
export default function RateForm({ path, label = 'Rate', onDone, existing }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [comment, setComment] = useState(existing?.comment ?? '');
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
      const body = { rating, ...(cleanComment ? { comment: cleanComment } : {}) };
      if (existing) await api.put(path, body);
      else await api.post(path, body);
      toast.success(existing ? 'Rating updated' : 'Rating submitted');
      setOpen(false);
      if (!existing) {
        setComment('');
        setRating(5);
      }
      onDone?.();
    } catch (err) {
      setError(err.message || 'Failed to submit rating');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setError('');
    setBusy(true);
    try {
      await api.del(path);
      toast.success('Rating deleted');
      setOpen(false);
      onDone?.();
    } catch (err) {
      setError(err.message || 'Failed to delete rating');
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
          setRating(existing?.rating ?? 5);
          setComment(existing?.comment ?? '');
          setOpen(true);
        }}
      >
        <StarIcon size={14} filled className="star-on" /> {existing && label === 'Rate' ? 'Edit rating' : label}
      </button>
      {open && (
        <Modal title={existing && label === 'Rate' ? 'Edit rating' : label} className="rate-modal-box" onClose={close}>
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
              label="Comment (optional)"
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
              {existing && (
                <button type="button" className="danger-outline" onClick={remove} disabled={busy} style={{ marginRight: 'auto' }}>
                  Delete rating
                </button>
              )}
              <button type="button" className="secondary" onClick={close} disabled={busy}>
                Cancel
              </button>
              <button type="submit" disabled={busy}>
                {busy ? 'Please wait…' : existing ? 'Save rating' : 'Submit rating'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
