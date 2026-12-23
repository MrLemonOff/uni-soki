import { useId } from "react";

function Morocco() {
  return (
    <svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice">
      <rect width="30" height="20" fill="#c1272d" />
      <path
        d="M15 4.6 L18.17 14.37 L9.86 8.33 H20.14 L11.83 14.37 Z"
        fill="none"
        stroke="#006233"
        strokeWidth="1.1"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function France() {
  return (
    <svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice">
      <rect width="10" height="20" fill="#002654" />
      <rect x="10" width="10" height="20" fill="#ffffff" />
      <rect x="20" width="10" height="20" fill="#ce1126" />
    </svg>
  );
}

function UnitedKingdom() {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice">
      <clipPath id={`t${id}`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#t${id})`} stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

function Spain() {
  return (
    <svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice">
      <rect width="30" height="20" fill="#aa151b" />
      <rect y="5" width="30" height="10" fill="#f1bf00" />
      <path d="M8.2 7.6 h4.6 v3.1 c0 1.5 -1 2.4 -2.3 2.8 c-1.3 -0.4 -2.3 -1.3 -2.3 -2.8 z" fill="#aa151b" stroke="#8c6d12" strokeWidth="0.35" />
      <rect x="9.9" y="8.5" width="1.2" height="2.6" fill="#f1bf00" />
    </svg>
  );
}

const FLAGS = { ma: Morocco, fr: France, gb: UnitedKingdom, es: Spain };

export default function Flag({ code, width = 30 }) {
  const F = FLAGS[code];
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-flex",
        flexShrink: 0,
        width,
        height: (width * 2) / 3,
        borderRadius: Math.round(width / 5),
        overflow: "hidden",
        boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.12)",
      }}
    >
      {F && <F />}
    </span>
  );
}
