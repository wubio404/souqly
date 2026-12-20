import { useState } from 'react';
import { api } from '../api.js';
import Stars from './Stars.jsx';

export function notifyReviewsChanged() {
  window.dispatchEvent(new CustomEvent('reviews:change'));
}

export function extractReceivedReview(item, kind) {
  if (!item || typeof item !== 'object') return null;

  if (kind === 'bo_order') {
    const rating = item.buyer_rating ?? item.rating ?? item.review_rating;
    const comment = item.buyer_comment ?? item.comment ?? item.review_text ?? '';
    const reviewId = item.buyer_review_id ?? item.review_id ?? null;
    const viewed = Boolean(item.buyer_review_viewed_at ?? item.review_viewed);
    if (rating != null || comment) {
      return { rating: rating ?? null, comment, reviewId, viewed };
    }
    return null;
  }

  const rating =
    item.received_rating ??
    (kind === 'bo_booking' ? item.bo_rating ?? item.owner_rating : item.equipment_rating);
  const comment =
    item.received_comment ??
    (kind === 'bo_booking' ? item.bo_comment ?? item.owner_comment : item.equipment_comment) ??
    '';
  const reviewId =
    item.received_review_id ??
    (kind === 'bo_booking' ? item.bo_review_id : item.equipment_review_id) ??
    null;
  const viewed = Boolean(
    item.received_review_viewed_at ??
      (kind === 'bo_booking' ? item.bo_review_viewed_at : item.equipment_review_viewed_at) ??
      item.review_viewed,
  );

  if (rating != null || comment) {
    return { rating: rating ?? null, comment, reviewId, viewed };
  }
  return null;
}

export function ReviewStatusPill({ review, locallyViewed = false }) {
  if (!review || review.viewed || locallyViewed) return null;
  return (
    <span className="review-received-pill">
      <span className="notif-dot" aria-hidden="true" />
      <span>Review received</span>
    </span>
  );
}

export function ReviewViewer({ review, authorLabel, onSeen }) {
  const [open, setOpen] = useState(false);
  if (!review) return null;

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && !review.viewed && review.reviewId) {
      onSeen?.(review.reviewId);
      api.patch(`/reviews/${review.reviewId}/view`)
        .then(() => notifyReviewsChanged())
        .catch(() => {});
    }
  };

  return (
    <div className="review-received-wrap">
      <div className="review-received-row">
        <button
          type="button"
          className="secondary small"
          aria-expanded={open}
          onClick={toggle}
        >
          {open ? 'Hide review' : 'View review'}
        </button>
      </div>
      {open && (
        <div className="review-panel" role="region" aria-label={authorLabel || 'Received review'}>
          <div className="review-panel-head">
            {authorLabel && <span className="review-author-label">{authorLabel}</span>}
            {review.rating != null ? (
              <Stars rating={review.rating} />
            ) : (
              <span className="muted caption">Rating score unavailable</span>
            )}
          </div>
          <p className="caption" style={{ margin: '0.35rem 0 0' }}>
            {review.comment || 'No written comment.'}
          </p>
        </div>
      )}
    </div>
  );
}

export default function ReviewBadge({ review, authorLabel, onSeen }) {
  if (!review) return null;
  return <ReviewViewer review={review} authorLabel={authorLabel} onSeen={onSeen} />;
}
