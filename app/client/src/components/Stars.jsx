import { StarIcon } from './Icons.jsx';

export default function Stars({ rating, count }) {
  if (rating == null) {
    return <span className="stars-empty muted">No ratings yet</span>;
  }
  const value = Number(rating);
  const rounded = Math.round(value);
  return (
    <span className="stars" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span className="stars-icons">
        {[1, 2, 3, 4, 5].map((i) => (
          <StarIcon
            key={i}
            size={14}
            filled={i <= rounded}
            className={i <= rounded ? 'star-on' : 'star-off'}
          />
        ))}
      </span>
      <span className="stars-val mono">{value.toFixed(1)}</span>
      {count != null && <span className="stars-count muted">({count})</span>}
    </span>
  );
}
