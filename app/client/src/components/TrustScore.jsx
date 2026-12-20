// Business owner trust score (0-100), colour-coded: 70+ good, 40-69 fair, below 40 low.
export default function TrustScore({ score }) {
  const n = Number(score);
  if (score == null || Number.isNaN(n)) return <span className="trust-badge mid">Trust —</span>;
  const tone = n >= 70 ? 'high' : n >= 40 ? 'mid' : 'low';
  return <span className={`trust-badge ${tone}`}>Trust {n}/100</span>;
}
