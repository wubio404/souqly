import { useState } from 'react';
import Stars from './Stars.jsx';

export function extractReceivedReview(item, kind) {
  if (!item || typeof item !== 'object') return null;

  if (kind === 'bo_order') {
    const obj = item.review ?? item.received_review ?? item.buyer_review;
    if (obj && typeof obj === 'object') {
      const rating = obj.rating ?? obj.score;
      const comment = obj.comment ?? obj.review_text ?? '';
      if (rating != null || comment) return { rating, comment };
    }
    const rating = item.rating ?? item.review_rating ?? item.buyer_rating;
    const comment = item.comment ?? item.review_text ?? item.buyer_comment ?? '';
    if (rating != null || comment || item.reviewed || item.rated) {
      return { rating: rating ?? null, comment };
    }
    return null;
  }

  // For bo_booking & wo_booking, avoid boolean `item.reviewed` (which marks outgoing review).
  const obj =
    item.received_review ??
    (kind === 'bo_booking'
      ? item.bo_review ?? item.owner_review ?? item.workshop_review
      : item.equipment_review ?? item.bo_review) ??
    (item.review && typeof item.review === 'object' ? item.review : null);

  if (obj && typeof obj === 'object') {
    const rating = obj.rating ?? obj.score;
    const comment = obj.comment ?? obj.review_text ?? '';
    if (rating != null || comment) return { rating, comment };
  }

  const rating =
    item.received_rating ??
    (kind === 'bo_booking' ? item.bo_rating ?? item.owner_rating : item.equipment_rating);
  const comment =
    item.received_comment ??
    (kind === 'bo_booking' ? item.bo_comment ?? item.owner_comment : item.equipment_comment) ??
    '';

  if (rating != null || comment) {
    return { rating: rating ?? null, comment };
  }
  return null;
}

export default function ReviewBadge({ review }) {
  const [open, setOpen] = useState(false);
  if (!review) return null;

  return (
    <div className="review-received-wrap">
      <div className="review-received-row">
        <span className="review-received-pill">
          <span className="notif-dot" aria-hidden="true" />
          <span>Review received</span>
        </span>
        <button
          type="button"
          className="secondary small"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Hide review' : 'View review'}
        </button>
      </div>
      {open && (
        <div className="review-panel" role="region" aria-label="Received review">
          {review.rating != null ? (
            <Stars rating={review.rating} />
          ) : (
            <span className="muted caption">Rating score unavailable</span>
          )}
          <p className="caption" style={{ margin: '0.35rem 0 0' }}>
            {review.comment || 'No written comment.'}
          </p>
        </div>
      )}
    </div>
  );
}
