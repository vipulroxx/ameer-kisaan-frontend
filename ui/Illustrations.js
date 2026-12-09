import React from 'react';

// Hand-made SVG illustrations (no licence to track, a few KB each). Colours come from CSS
// variables set by the theme, so they recolour for dark mode automatically:
//   --mui-palette-primary-main, --mui-palette-secondary-main, --mui-palette-tint-main …
// Every illustration is decorative (aria-hidden); the text next to it carries the meaning.

const P = 'var(--mui-palette-primary-main, #1f5130)';
const PL = 'var(--mui-palette-primary-light, #2e7044)';
const G = 'var(--mui-palette-secondary-main, #e3a51f)';
const T = 'var(--mui-palette-tint-main, #e4efe1)';
const S = 'var(--mui-palette-surface-main, #f1ead6)';

const Svg = ({ children, viewBox = '0 0 160 120', ...rest }) => (
  <svg viewBox={viewBox} aria-hidden="true" focusable="false" role="presentation" style={{ display: 'block', width: '100%', height: 'auto' }} {...rest}>
    {children}
  </svg>
);

// Sunrise over hills and paddy rows: screen headers.
export const FieldScene = (props) => (
  <Svg viewBox="0 0 240 140" {...props}>
    <defs>
      <linearGradient id="ak-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={G} stopOpacity="0.35" />
        <stop offset="1" stopColor={T} stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="240" height="140" fill="url(#ak-sky)" />
    <circle cx="176" cy="58" r="22" fill={G} opacity="0.9" />
    <path d="M0 86 Q40 58 84 76 T170 70 T240 78 V140 H0Z" fill={PL} opacity="0.35" />
    <path d="M0 98 Q60 80 120 94 T240 90 V140 H0Z" fill={PL} opacity="0.6" />
    <path d="M0 110 Q70 98 140 108 T240 104 V140 H0Z" fill={P} />
    {[18, 44, 70, 96, 122, 148, 174, 200, 226].map((x, i) => (
      <g key={x} transform={`translate(${x} ${118 + (i % 2) * 4})`} stroke={G} strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M0 14 V0" /><path d="M0 6 Q-6 2 -8 -4" /><path d="M0 6 Q6 2 8 -4" /><path d="M0 11 Q-5 8 -7 3" /><path d="M0 11 Q5 8 7 3" />
      </g>
    ))}
  </Svg>
);

// A seedling in a pot: "no crops yet".
export const Sprout = (props) => (
  <Svg {...props}>
    <ellipse cx="80" cy="108" rx="52" ry="8" fill={T} />
    <path d="M52 70 H108 L100 106 H60Z" fill={G} />
    <rect x="48" y="62" width="64" height="12" rx="4" fill={G} opacity="0.85" />
    <path d="M80 62 V34" stroke={P} strokeWidth="4" strokeLinecap="round" />
    <path d="M80 44 C62 44 52 32 50 18 C66 18 78 28 80 44Z" fill={PL} />
    <path d="M80 38 C96 38 108 28 112 12 C94 12 82 22 80 38Z" fill={P} />
  </Svg>
);

// Sacks and a basket: empty stock.
export const Harvest = (props) => (
  <Svg {...props}>
    <ellipse cx="80" cy="108" rx="60" ry="8" fill={T} />
    <path d="M30 104 C26 80 32 62 46 56 L62 56 C76 62 80 80 76 104Z" fill={S} stroke={G} strokeWidth="3" />
    <path d="M44 56 L48 46 H60 L64 56" fill="none" stroke={G} strokeWidth="3" strokeLinejoin="round" />
    <path d="M84 104 C80 84 86 70 98 64 L114 64 C126 70 132 84 128 104Z" fill={G} opacity="0.85" />
    <path d="M98 64 L101 54 H111 L114 64" fill="none" stroke={P} strokeWidth="3" strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={46 + i * 9} cy={78 + (i % 2) * 6} rx="3" ry="5" fill={G} transform={`rotate(${-20 + i * 20} ${46 + i * 9} 80)`} />)}
  </Svg>
);

// Two speech bubbles with a leaf: community forum.
export const Conversation = (props) => (
  <Svg {...props}>
    <ellipse cx="80" cy="108" rx="56" ry="8" fill={T} />
    <rect x="18" y="20" width="80" height="50" rx="16" fill={PL} />
    <path d="M36 70 L32 86 L52 70Z" fill={PL} />
    <rect x="62" y="44" width="80" height="48" rx="16" fill={G} />
    <path d="M124 92 L130 104 L110 92Z" fill={G} />
    {[38, 56, 74].map((x) => <circle key={x} cx={x} cy="45" r="5" fill="#fff" />)}
    <path d="M102 74 C92 74 86 66 86 58 C96 58 102 64 102 74Z M102 74 C110 74 118 68 118 58 C108 58 102 64 102 74Z" fill={P} />
  </Svg>
);

// A clipboard with a leaf and a magnifier: reports and problems.
export const Inspect = (props) => (
  <Svg {...props}>
    <ellipse cx="80" cy="110" rx="52" ry="7" fill={T} />
    <rect x="40" y="16" width="64" height="88" rx="10" fill={S} stroke={G} strokeWidth="3" />
    <rect x="58" y="10" width="28" height="14" rx="5" fill={G} />
    {[44, 58, 72].map((y) => <rect key={y} x="52" y={y} width="40" height="5" rx="2.5" fill={T} />)}
    <circle cx="104" cy="74" r="20" fill="none" stroke={P} strokeWidth="6" />
    <path d="M118 88 L132 102" stroke={P} strokeWidth="8" strokeLinecap="round" />
    <path d="M104 84 C96 84 92 78 92 72 C100 72 104 76 104 84Z M104 84 C110 84 116 80 116 72 C108 72 104 76 104 84Z" fill={PL} />
  </Svg>
);

// A government building with a coin: schemes.
export const Support = (props) => (
  <Svg {...props}>
    <ellipse cx="80" cy="110" rx="58" ry="7" fill={T} />
    <path d="M28 46 L80 18 L132 46Z" fill={P} />
    <rect x="30" y="46" width="100" height="8" fill={PL} />
    {[40, 62, 84, 106].map((x) => <rect key={x} x={x} y="56" width="12" height="40" rx="2" fill={S} stroke={PL} strokeWidth="2" />)}
    <rect x="26" y="96" width="108" height="10" rx="3" fill={P} />
    <circle cx="124" cy="34" r="16" fill={G} />
    <text x="124" y="40" textAnchor="middle" fontSize="17" fontWeight="700" fill="#1b1300">₹</text>
  </Svg>
);

// Sun, cloud and rain: weather.
export const Sky = (props) => (
  <Svg {...props}>
    <circle cx="62" cy="46" r="24" fill={G} />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <rect key={a} x="60" y="8" width="4" height="10" rx="2" fill={G} transform={`rotate(${a} 62 46)`} />
    ))}
    <path d="M58 92 C44 92 40 76 52 72 C52 58 72 54 78 66 C86 54 108 58 106 74 C120 74 122 92 108 92Z" fill={S} stroke={PL} strokeWidth="3" />
    {[64, 82, 100].map((x) => <path key={x} d={`M${x} 100 l-4 10`} stroke={PL} strokeWidth="4" strokeLinecap="round" />)}
  </Svg>
);

// Kisaan AI: a friendly sprout with a chat bubble.
export const Helper = (props) => (
  <Svg {...props}>
    <ellipse cx="80" cy="108" rx="50" ry="8" fill={T} />
    <circle cx="72" cy="70" r="34" fill={P} />
    <circle cx="60" cy="66" r="5" fill="#fff" /><circle cx="84" cy="66" r="5" fill="#fff" />
    <path d="M60 82 Q72 92 84 82" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M72 36 V22" stroke={P} strokeWidth="4" strokeLinecap="round" />
    <path d="M72 26 C62 26 56 18 56 10 C66 10 72 16 72 26Z" fill={PL} />
    <path d="M72 24 C82 24 88 16 90 8 C80 8 74 14 72 24Z" fill={G} />
    <rect x="104" y="22" width="44" height="30" rx="10" fill={G} />
    <path d="M112 52 L108 62 L122 52Z" fill={G} />
    {[116, 126, 136].map((x) => <circle key={x} cx={x} cy="37" r="3" fill="#1b1300" />)}
  </Svg>
);

// Crop-group badges (cereal, millet, pulse, oilseed, vegetable).
export function CropArt({ group = 'cereal', ...props }) {
  const art = {
    cereal: (
      <g stroke={G} strokeWidth="3" strokeLinecap="round" fill={G}>
        <path d="M40 64 V20" fill="none" />
        {[24, 32, 40, 48].map((y) => (
          <g key={y}><ellipse cx="34" cy={y} rx="4" ry="7" transform={`rotate(-30 34 ${y})`} /><ellipse cx="46" cy={y} rx="4" ry="7" transform={`rotate(30 46 ${y})`} /></g>
        ))}
      </g>
    ),
    millet: (
      <g>
        <path d="M40 66 V30" stroke={P} strokeWidth="3" strokeLinecap="round" />
        <rect x="32" y="10" width="16" height="30" rx="8" fill={G} />
        {[16, 24, 32].map((y) => <path key={y} d={`M33 ${y} H47`} stroke="#fff" strokeOpacity="0.5" strokeWidth="2" />)}
      </g>
    ),
    pulse: (
      <g>
        <path d="M14 52 C20 30 52 22 66 30 C60 50 34 62 14 52Z" fill={PL} />
        {[28, 40, 52].map((x, i) => <circle key={x} cx={x} cy={44 - i * 4} r="5" fill={T} />)}
      </g>
    ),
    oilseed: (
      <g>
        <path d="M40 66 V36" stroke={P} strokeWidth="3" strokeLinecap="round" />
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="40" cy="20" rx="6" ry="11" fill={G} transform={`rotate(${a} 40 28)`} />)}
        <circle cx="40" cy="28" r="5" fill={P} />
      </g>
    ),
    vegetable: (
      <g>
        <circle cx="40" cy="44" r="20" fill="#d84315" />
        <path d="M40 24 C34 16 28 16 24 18 C30 22 34 24 40 26 C46 24 50 22 56 18 C52 16 46 16 40 24Z" fill={PL} />
      </g>
    ),
  }[group] || null;
  return (
    <Svg viewBox="0 0 80 72" {...props}>
      <circle cx="40" cy="38" r="34" fill={T} />
      {art}
    </Svg>
  );
}

// One picture per growth stage, so a farmer can follow the timeline without reading.
// kind: sowing | germination | transplant | vegetative | flowering | fruiting | harvest
export function StageArt({ kind = 'vegetative', ...props }) {
  const soil = <path d="M6 62 Q40 56 74 62 V72 H6Z" fill="#8d6e63" opacity="0.85" />;
  const stem = (h) => <path d={`M40 62 V${62 - h}`} stroke={P} strokeWidth="3" strokeLinecap="round" />;
  const leaf = (x, y, flip) => <path d={`M40 ${y} C${40 + (flip ? -1 : 1) * 14} ${y - 2} ${40 + (flip ? -1 : 1) * 18} ${y - 10} ${40 + (flip ? -1 : 1) * x} ${y - 16} C${40 + (flip ? -1 : 1) * 6} ${y - 14} 40 ${y - 8} 40 ${y}Z`} fill={flip ? PL : P} />;
  const art = {
    sowing: (
      <g>
        {soil}
        {[22, 34, 46, 58].map((x, i) => <ellipse key={x} cx={x} cy={58 - (i % 2) * 2} rx="3" ry="4.5" fill={G} />)}
        <path d="M54 12 C62 20 62 30 56 38" stroke={P} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M46 10 Q56 4 64 12 L60 18 Q52 12 46 16Z" fill={PL} />
      </g>
    ),
    germination: <g>{soil}<ellipse cx="40" cy="62" rx="6" ry="4" fill={G} />{stem(14)}{leaf(10, 50, false)}{leaf(10, 50, true)}</g>,
    transplant: (
      <g>
        <path d="M6 58 Q40 52 74 58 V72 H6Z" fill="#4fc3f7" opacity="0.5" />{soil}
        {[18, 40, 62].map((x) => (
          <g key={x} stroke={P} strokeWidth="2.5" strokeLinecap="round" fill="none">
            <path d={`M${x} 62 V40`} /><path d={`M${x} 50 Q${x - 7} 44 ${x - 9} 36`} /><path d={`M${x} 50 Q${x + 7} 44 ${x + 9} 36`} />
          </g>
        ))}
      </g>
    ),
    vegetative: <g>{soil}{stem(40)}{leaf(16, 56, false)}{leaf(16, 52, true)}{leaf(14, 42, false)}{leaf(14, 38, true)}{leaf(10, 28, false)}</g>,
    flowering: (
      <g>{soil}{stem(40)}{leaf(16, 54, false)}{leaf(16, 48, true)}{leaf(12, 38, false)}
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="40" cy="12" rx="4" ry="7" fill={G} transform={`rotate(${a} 40 18)`} />)}
        <circle cx="40" cy="18" r="4" fill="#fff" />
      </g>
    ),
    fruiting: (
      <g>{soil}<path d="M40 62 V24 Q44 14 54 10" stroke={P} strokeWidth="3" fill="none" strokeLinecap="round" />{leaf(16, 54, false)}{leaf(16, 48, true)}
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={46 + i * 3} cy={26 - i * 4} rx="3" ry="5" fill={G} transform={`rotate(40 ${46 + i * 3} ${26 - i * 4})`} />)}
      </g>
    ),
    harvest: (
      <g>
        {soil}
        <path d="M24 62 L34 22 M30 62 L36 22 M36 62 L38 22 M42 62 L40 22 M48 62 L42 22" stroke={G} strokeWidth="3" strokeLinecap="round" />
        <rect x="27" y="40" width="22" height="6" rx="2" fill="#8d6e63" />
        <path d="M54 20 A16 16 0 0 1 70 40" stroke="#90a4ae" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M70 40 L64 58" stroke="#6d4c41" strokeWidth="5" strokeLinecap="round" />
      </g>
    ),
  }[kind] || null;
  return (
    <Svg viewBox="0 0 80 72" {...props}>
      <circle cx="40" cy="38" r="34" fill={T} />
      {art}
    </Svg>
  );
}
