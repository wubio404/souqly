// Business owner trust score (0-100): 70+ good (green), 40-69 average (neutral), <40 low (red).
export function trustTier(score) {
  if (score == null || score === '') {
    return { tone: 'none', label: 'Unrated', score: null };
  }
  const n = Number(score);
  if (Number.isNaN(n)) {
    return { tone: 'none', label: 'Unrated', score: null };
  }
  if (n >= 70) return { tone: 'high', label: 'Good', score: n };
  if (n >= 40) return { tone: 'mid', label: 'Average', score: n };
  return { tone: 'low', label: 'Low', score: n };
}

export default function TrustScore({ score }) {
  const tier = trustTier(score);
  if (tier.score == null) return <span className="trust-badge none">Trust —</span>;
  return <span className={`trust-badge ${tier.tone}`}>Trust {tier.score}/100</span>;
}
