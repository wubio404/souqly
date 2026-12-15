import { useState } from 'react';
import { api } from '../api.js';
import { toast } from '../toast.js';
import { Field, Form } from './Form.jsx';
import { StarIcon } from './Icons.jsx';
import { Modal } from './Page.jsx';

const labels = ['', 'Bad', 'Poor', 'Okay', 'Good', 'Excellent'];

export default function RateForm({ path, label = 'Rate', onDone }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);

  const submit = async (v) => {
    const comment = v.comment?.trim();
    await api.post(path, { rating, ...(comment ? { comment } : {}) });
    toast.success('Rating submitted');
    setOpen(false);
    onDone?.();
  };

  return (
    <>
      <button type="button" className="secondary small" onClick={() => setOpen(true)}>
        <StarIcon size={14} filled className="star-on" /> {label}
      </button>
      {open && (
        <Modal title={label} onClose={() => setOpen(false)}>
          <Form submitLabel="Submit rating" onSubmit={submit}>
            <div className="field">
              <span className="field-label">Rating</span>
              <div className="star-picker" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} ${n === 1 ? 'star' : 'stars'} — ${labels[n]}`}
                    className={`star-pick-btn ${n <= rating ? 'on' : ''}`}
                    onClick={() => setRating(n)}
                  >
                    <StarIcon size={24} filled={n <= rating} />
                  </button>
                ))}
                <span className="muted caption" style={{ marginLeft: '0.4rem' }}>
                  {rating} · {labels[rating]}
                </span>
              </div>
            </div>
            <Field label="Comment" name="comment" textarea placeholder="Share your experience (optional)" />
          </Form>
        </Modal>
      )}
    </>
  );
}
