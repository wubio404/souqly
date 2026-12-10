export default function PriceTag({ value, unit, size = 'md' }) {
  if (value == null) return <span className="price-tag muted">—</span>;
  const formatted = Number(value).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return (
    <span className={`price-tag price-${size}`}>
      <span className="price-cur">EGP</span>{' '}
      <span className="price-num mono">{formatted}</span>
      {unit && <span className="price-unit muted"> {unit}</span>}
    </span>
  );
}
