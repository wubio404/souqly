const PALETTES = [
  ['var(--ph-sand)', 'var(--ph-sand-ink)'],
  ['var(--ph-clay)', 'var(--ph-clay-ink)'],
  ['var(--ph-sage)', 'var(--ph-sage-ink)'],
  ['var(--ph-slate)', 'var(--ph-slate-ink)'],
  ['var(--ph-lilac)', 'var(--ph-lilac-ink)'],
];

function hashText(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

function MachineGlyph({ name = '', size }) {
  const s = name.toLowerCase();
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (s.includes('laser')) {
    return (
      <svg {...common}>
        <path d="M12 10h24v6H12z" />
        <path d="M24 16v8" />
        <path d="M24 26v10" strokeDasharray="3 3" />
        <path d="M10 38h28" />
        <path d="M19 32l5 4 5-4" />
      </svg>
    );
  }
  if (s.includes('cnc') || s.includes('mill') || s.includes('router') || s.includes('lathe')) {
    return (
      <svg {...common}>
        <path d="M10 12h28" />
        <path d="M18 12v8h12v-8" />
        <path d="M22 20v11l2 3 2-3V20" />
        <path d="M10 38h28" />
        <path d="M14 34h20v4H14z" />
      </svg>
    );
  }
  if (s.includes('3d') || s.includes('print')) {
    return (
      <svg {...common}>
        <rect x="9" y="8" width="30" height="30" rx="3" />
        <path d="M9 17h30" />
        <path d="M24 17v7l-2 2h4l-2-2" />
        <path d="M17 34l7-4 7 4v4H17z" />
      </svg>
    );
  }
  if (s.includes('embroider') || s.includes('sew')) {
    return (
      <svg {...common}>
        <path d="M10 35h28" />
        <path d="M12 35V19a6 6 0 0 1 6-6h14v10H20v12" />
        <path d="M30 23v8" />
        <circle cx="17" cy="18" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (s.includes('weld')) {
    return (
      <svg {...common}>
        <path d="M12 34l11-11" />
        <path d="M23 23l5-5 4 4-5 5" />
        <path d="M10 36h28" />
        <path d="M17 14l2 4M23 11l-1 4M12 20l4 1" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="24" cy="24" r="6" />
      <path d="M24 10v4M24 34v4M10 24h4M34 24h4M14.1 14.1l2.8 2.8M31.1 31.1l2.8 2.8M33.9 14.1l-2.8 2.8M16.9 31.1l-2.8 2.8" />
    </svg>
  );
}

function ProductGlyph({ size }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 18l14-8 14 8v14l-14 8-14-8V18Z" />
      <path d="M10 18l14 8 14-8" />
      <path d="M24 26v14" />
      <path d="M17 14l14 8" />
    </svg>
  );
}

function BrandGlyph({ size }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 18l3-8h26l3 8" />
      <path d="M8 18a5.3 5.3 0 0 0 10.6 0 5.3 5.3 0 0 0 10.8 0 5.3 5.3 0 0 0 10.6 0" />
      <path d="M11 23v15h26V23" />
      <path d="M19 38v-9h10v9" />
    </svg>
  );
}

export default function Placeholder({
  name = '',
  kind = 'product',
  ratio = '4/3',
  label,
  compact = false,
  className = '',
}) {
  const [bg, fg] = PALETTES[hashText(name || kind) % PALETTES.length];
  const glyphSize = compact ? 22 : 42;
  const pill = label ?? name;

  return (
    <div
      className={`placeholder dot-grid ${compact ? 'compact' : ''} ${className}`}
      style={{ backgroundColor: bg, color: fg, aspectRatio: ratio }}
    >
      <span className="placeholder-glyph">
        {kind === 'machine' && <MachineGlyph name={name} size={glyphSize} />}
        {kind === 'brand' && <BrandGlyph size={glyphSize} />}
        {kind !== 'machine' && kind !== 'brand' && <ProductGlyph size={glyphSize} />}
      </span>
      {!compact && pill && <span className="placeholder-pill mono">{pill}</span>}
    </div>
  );
}
