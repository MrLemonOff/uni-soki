const ART = {
  fonctions: (
    <>
      <rect x="20" y="14" width="200" height="122" rx="8" fill="#ffffff" />
      <g stroke="#dcdcdc" strokeWidth="1">
        {[50, 80, 110, 140, 170, 200].map((x) => (
          <line key={x} x1={x} y1="14" x2={x} y2="136" />
        ))}
        {[40, 62, 84, 106, 128].map((y) => (
          <line key={y} x1="20" y1={y} x2="220" y2={y} />
        ))}
      </g>
      <line x1="20" y1="84" x2="220" y2="84" stroke="#555" strokeWidth="1.4" />
      <line x1="120" y1="14" x2="120" y2="136" stroke="#555" strokeWidth="1.4" />
      <path d="M26 128 Q70 -20 120 84 T214 20" fill="none" stroke="#2d70b3" strokeWidth="3" />
      <path d="M26 50 C70 150 90 20 120 84 S180 150 214 100" fill="none" stroke="#c74440" strokeWidth="3" />
    </>
  ),
  mecanique: (
    <>
      <rect x="20" y="14" width="200" height="122" rx="8" fill="#1d2433" />
      <path d="M30 100 L150 126 L30 126Z" fill="#4a5b78" />
      <rect x="64" y="78" width="26" height="26" rx="3" fill="#e8710a" transform="rotate(12 77 91)" />
      <circle cx="170" cy="110" r="14" fill="#5aa9ff" />
      <path d="M52 40 C90 10 140 10 168 60" fill="none" stroke="#ffffff" strokeWidth="2" strokeDasharray="4 5" />
      <circle cx="168" cy="60" r="7" fill="#f5a524" />
      <line x1="190" y1="126" x2="212" y2="126" stroke="#8aa" strokeWidth="3" />
    </>
  ),
  electrostatique: (
    <>
      <rect x="20" y="14" width="200" height="122" rx="8" fill="#241f3a" />
      <g fill="none" stroke="#cdbfff" strokeWidth="2" strokeLinecap="round" opacity="0.6">
        <path d="M80 75 H160" />
        <path d="M80 75 C100 40 140 40 160 75" />
        <path d="M80 75 C100 110 140 110 160 75" />
        <path d="M80 75 C88 12 152 12 160 75" />
        <path d="M80 75 C88 138 152 138 160 75" />
        <path d="M80 75 H30" />
        <path d="M80 75 C56 62 44 46 34 30" />
        <path d="M80 75 C56 88 44 104 34 120" />
        <path d="M160 75 H210" />
        <path d="M160 75 C184 62 196 46 206 30" />
        <path d="M160 75 C184 88 196 104 206 120" />
      </g>
      <circle cx="80" cy="75" r="18" fill="#ff6b6b" />
      <path d="M71 75 H89 M80 66 V84" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="160" cy="75" r="18" fill="#5aa9ff" />
      <path d="M151 75 H169" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="116" cy="49" r="7" fill="#f5a524" />
      <path d="M122 50 L140 54" stroke="#f5a524" strokeWidth="3" strokeLinecap="round" />
      <path d="M147 56 L136 59 L139 48Z" fill="#f5a524" />
    </>
  ),
  programmation: (
    <>
      <rect x="20" y="14" width="200" height="122" rx="8" fill="#16202b" />
      <path d="M20 36 V22 Q20 14 28 14 H212 Q220 14 220 22 V36Z" fill="#263445" />
      <circle cx="33" cy="25" r="3.5" fill="#ff6b6b" />
      <circle cx="45" cy="25" r="3.5" fill="#f5a524" />
      <circle cx="57" cy="25" r="3.5" fill="#33d6a6" />
      <g fill="#4a5b78">
        {[48, 62, 76, 90, 104, 118].map((y) => (
          <rect key={y} x="31" y={y} width="7" height="5" rx="2" />
        ))}
      </g>
      <rect x="48" y="48" width="30" height="5" rx="2.5" fill="#c792ea" />
      <rect x="84" y="48" width="46" height="5" rx="2.5" fill="#e6e9ef" />
      <rect x="60" y="62" width="26" height="5" rx="2.5" fill="#5aa9ff" />
      <rect x="92" y="62" width="20" height="5" rx="2.5" fill="#f5a524" />
      <rect x="118" y="62" width="34" height="5" rx="2.5" fill="#e6e9ef" />
      <rect x="72" y="76" width="52" height="5" rx="2.5" fill="#33d6a6" />
      <rect x="72" y="90" width="24" height="5" rx="2.5" fill="#e6e9ef" />
      <rect x="102" y="90" width="30" height="5" rx="2.5" fill="#f5a524" />
      <rect x="60" y="104" width="22" height="5" rx="2.5" fill="#c792ea" />
      <rect x="48" y="118" width="14" height="5" rx="2.5" fill="#e6e9ef" />
      <circle cx="188" cy="108" r="19" fill="#33d6a6" />
      <path d="M182 98 L199 108 L182 118Z" fill="#10231c" />
    </>
  ),
};

export default function LabArt({ id, className }) {
  return (
    <svg viewBox="0 0 240 150" className={className} aria-hidden="true">
      {ART[id]}
    </svg>
  );
}
