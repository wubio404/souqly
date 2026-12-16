/**
 * Resolve stored image paths for safe rendering across local Vite proxy and split origins.
 * - Keeps absolute HTTP(S), blob, and data URIs unchanged.
 * - Serves `/uploads/...` through VITE_API_URL when configured (otherwise relative proxy).
 * - Serves static `/images/...` from Vite `public/` with a single leading slash.
 */
export function resolveImageUrl(url) {
  if (url == null) return null;
  const trimmed = String(url).trim();
  if (!trimmed) return null;

  if (/^(https?:\/\/|blob:|data:)/i.test(trimmed)) {
    return trimmed;
  }

  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;

  if (normalized.startsWith('/uploads/') || normalized === '/uploads') {
    const base = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
    return base ? `${base}${normalized}` : normalized;
  }

  return normalized;
}
