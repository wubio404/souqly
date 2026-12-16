import { useEffect, useState } from 'react';
import { resolveImageUrl } from '../utils/imageUrl.js';

function getInitials(text) {
  const cleaned = String(text || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim();
  if (!cleaned) return 'S';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return words[0].slice(0, 2).toUpperCase();
}

const DEFAULT_ASPECT_BY_VARIANT = {
  logo: 'aspect-square',
  thumbnail: 'aspect-square',
  card: 'aspect-[4/3]',
  hero: 'aspect-square',
};

/**
 * Architectural outline-framed entity image with Serif initials fallback.
 * Variants: 'logo' | 'card' | 'thumbnail' | 'hero'
 */
export default function EntityImage({
  src,
  alt,
  fallbackName,
  variant = 'card',
  aspectClass,
  fit = 'cover',
  className = '',
  badge,
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const resolved = resolveImageUrl(src);
  const showImage = Boolean(resolved) && !hasError;
  const initials = getInitials(fallbackName || alt);
  const ratioClass = aspectClass ?? DEFAULT_ASPECT_BY_VARIANT[variant] ?? 'aspect-[4/3]';
  const fitClass = fit === 'contain' ? 'entity-img-contain' : 'entity-img-cover';

  return (
    <div
      className={`entity-image entity-image--${variant} ${ratioClass} ${showImage ? 'has-img' : 'is-fallback'} ${className}`.trim()}
    >
      {showImage ? (
        <img
          src={resolved}
          alt={alt || fallbackName || 'Entity image'}
          loading="lazy"
          className={`entity-image-img ${fitClass}`}
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="entity-image-fallback" aria-label={alt || fallbackName || 'Placeholder'}>
          <span className="entity-image-initials">{initials}</span>
        </div>
      )}
      {badge && <span className="entity-image-badge">{badge}</span>}
    </div>
  );
}
