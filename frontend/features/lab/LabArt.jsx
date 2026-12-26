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
  analyse: (
    <>
      <rect x="20" y="14" width="200" height="122" rx="8" fill="#14233d" />
      <path d="M36 122 H206 M36 122 V26" stroke="#6f86ad" strokeWidth="2" strokeLinecap="round" />
      <path d="M36 122 L132 26" stroke="#6f86ad" strokeWidth="2" strokeDasharray="4 5" />
      <path d="M36 92 C64 62 104 50 206 38" fill="none" stroke="#5aa9ff" strokeWidth="4" strokeLinecap="round" />
      <path d="M42 122 V86 H72 V64 H94 V56 H102" fill="none" stroke="#ff6b6b" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="103" cy="55" r="7" fill="#f5a524" />
      <rect x="140" y="72" width="66" height="22" rx="4" fill="#33d6a6" opacity="0.28" />
      <path d="M140 83 H206" stroke="#33d6a6" strokeWidth="1.6" strokeDasharray="3 4" />
      <g fill="#33d6a6">
        <circle cx="166" cy="79" r="4" />
        <circle cx="180" cy="85" r="4" />
        <circle cx="194" cy="82" r="4" />
      </g>
      <circle cx="152" cy="106" r="4" fill="#ff6b6b" />
    </>
  ),
  algebre: (
    <>
      <rect x="20" y="14" width="200" height="122" rx="8" fill="#2b1d3f" />
      <circle cx="84" cy="75" r="44" fill="none" stroke="#6b5590" strokeWidth="3" />
      <path d="M84 31 L115 106 L40 75 L115 44 L84 119 L53 44 L128 75 L53 106Z" fill="none" stroke="#c792ea" strokeWidth="2.5" strokeLinejoin="round" />
      <g fill="#ffffff">
        <circle cx="84" cy="31" r="6" />
        <circle cx="115" cy="44" r="6" />
        <circle cx="128" cy="75" r="6" />
        <circle cx="84" cy="119" r="6" />
        <circle cx="53" cy="106" r="6" />
        <circle cx="40" cy="75" r="6" />
        <circle cx="53" cy="44" r="6" />
      </g>
      <circle cx="115" cy="106" r="8" fill="#f5a524" />
      <rect x="146" y="46" width="36" height="36" rx="3" fill="#5aa9ff" />
      <rect x="184" y="46" width="22" height="22" rx="3" fill="#f5a524" />
      <rect x="184" y="70" width="12" height="12" rx="2" fill="#33d6a6" />
      <rect x="198" y="70" width="8" height="12" rx="2" fill="#ff6b6b" />
      <path d="M146 98 H206 M146 110 H188" stroke="#8d78b3" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  mecanique: (
    <>
      <rect x="20" y="14" width="200" height="122" rx="8" fill="#33201c" />
      <rect x="48" y="66" width="72" height="50" fill="#e8710a" opacity="0.35" />
      <path d="M46 32 V118 H122 V32" fill="none" stroke="#f3e6dc" strokeWidth="4" strokeLinejoin="round" />
      <rect x="49" y="56" width="70" height="11" rx="2" fill="#b9c2cc" />
      <path d="M84 56 V24" stroke="#b9c2cc" strokeWidth="7" strokeLinecap="round" />
      <g fill="#ffb259">
        <circle cx="62" cy="82" r="5" />
        <circle cx="82" cy="96" r="5" />
        <circle cx="104" cy="80" r="5" />
        <circle cx="66" cy="106" r="5" />
        <circle cx="106" cy="104" r="5" />
      </g>
      <path d="M68 132 C60 126 68 122 70 118 C76 124 78 128 72 132Z M96 132 C88 126 96 122 98 118 C104 124 106 128 100 132Z" fill="#ff6b6b" />
      <path d="M144 36 V112 H208" fill="none" stroke="#c9a99a" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M156 46 C160 80 176 94 202 98 V112 H156Z" fill="#5aa9ff" opacity="0.3" />
      <path d="M156 46 C160 80 176 94 202 98" fill="none" stroke="#5aa9ff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="156" cy="46" r="5" fill="#ffffff" />
      <circle cx="202" cy="98" r="6" fill="#f5a524" />
    </>
  ),
  architecture: (
    <>
      <rect x="20" y="14" width="200" height="122" rx="8" fill="#12302c" />
      <g stroke="#33d6a6" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M34 54 H78 M34 96 H78" />
        <path d="M150 75 H182" stroke="#f5a524" />
      </g>
      <path d="M78 38 H108 C134 38 150 56 150 75 C150 94 134 112 108 112 H78Z" fill="#1f4f49" stroke="#8ff0d5" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="34" cy="54" r="7" fill="#33d6a6" />
      <circle cx="34" cy="96" r="7" fill="#33d6a6" />
      <circle cx="194" cy="75" r="22" fill="#f5a524" opacity="0.25" />
      <circle cx="194" cy="75" r="13" fill="#f5a524" />
      <path d="M100 62 V88 M94 67 L100 62 M112 75 A6 13 0 1 0 124 75 A6 13 0 1 0 112 75" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
      <g fill="#8ff0d5" opacity="0.75">
        {[40, 58, 76, 94, 112, 130, 148, 166].map((x, i) => (
          <rect key={x} x={x} y="121" width="11" height="6" rx="2" opacity={i % 3 ? 1 : 0.35} />
        ))}
      </g>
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
