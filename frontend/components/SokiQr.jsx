"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

const FINDER = 7;
const cache = new Map();

function readMatrix(svg) {
  const size = Number(/0 0 (\d+) \d+/.exec(svg.getAttribute("viewBox") || "")?.[1] || 0);
  const matrix = Array.from({ length: size }, () => Array(size).fill(false));
  const markup = svg.innerHTML;
  for (const run of markup.matchAll(/M(\d+)[ ,](\d+)\s*h(\d+)/g)) {
    const x = Number(run[1]);
    const y = Number(run[2]);
    const len = Number(run[3]);
    if (!matrix[y]) continue;
    for (let i = 0; i < len; i += 1) matrix[y][x + i] = true;
  }
  return matrix;
}

const inFinder = (x, y, size) => (x < FINDER && y < FINDER) || (x >= size - FINDER && y < FINDER) || (x < FINDER && y >= size - FINDER);

const roundedRect = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;

const finderPath = (x, y) => `${roundedRect(x, y, 7, 7, 2.4)}${roundedRect(x + 1, y + 1, 5, 5, 1.5)}${roundedRect(x + 2, y + 2, 3, 3, 1.1)}`;

function buildPath(matrix, span) {
  const size = matrix.length;
  const mid = size / 2;
  const at = (x, y) => x >= 0 && y >= 0 && x < size && y < size && matrix[y][x];
  const cleared = (x, y) => Math.abs(x + 0.5 - mid) < span / 2 && Math.abs(y + 0.5 - mid) < span / 2;
  const dark = (x, y) => at(x, y) && !inFinder(x, y, size) && !cleared(x, y);
  const r = 0.5;
  const parts = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (dark(x, y)) {
        const n = dark(x, y - 1);
        const e = dark(x + 1, y);
        const s = dark(x, y + 1);
        const w = dark(x - 1, y);
        const tl = !n && !w ? r : 0;
        const tr = !n && !e ? r : 0;
        const br = !s && !e ? r : 0;
        const bl = !s && !w ? r : 0;
        parts.push(
          `M${x + tl} ${y}H${x + 1 - tr}${tr ? `a${tr} ${tr} 0 0 1 ${tr} ${tr}` : ""}V${y + 1 - br}${br ? `a${br} ${br} 0 0 1 ${-br} ${br}` : ""}H${x + bl}${bl ? `a${bl} ${bl} 0 0 1 ${-bl} ${-bl}` : ""}V${y + tl}${tl ? `a${tl} ${tl} 0 0 1 ${tl} ${-tl}` : ""}z`,
        );
      } else if (!inFinder(x, y, size)) {
        const n = dark(x, y - 1);
        const e = dark(x + 1, y);
        const s = dark(x, y + 1);
        const w = dark(x - 1, y);
        if (n && w && dark(x - 1, y - 1)) parts.push(`M${x} ${y}h${r}a${r} ${r} 0 0 0 ${-r} ${r}z`);
        if (n && e && dark(x + 1, y - 1)) parts.push(`M${x + 1} ${y}v${r}a${r} ${r} 0 0 0 ${-r} ${-r}z`);
        if (s && w && dark(x - 1, y + 1)) parts.push(`M${x} ${y + 1}v${-r}a${r} ${r} 0 0 0 ${r} ${r}z`);
        if (s && e && dark(x + 1, y + 1)) parts.push(`M${x + 1} ${y + 1}h${-r}a${r} ${r} 0 0 0 ${r} ${-r}z`);
      }
    }
  }
  parts.push(finderPath(0, 0), finderPath(size - FINDER, 0), finderPath(0, size - FINDER));
  return parts.join("");
}

export function useQrGeometry(value) {
  const [geo, setGeo] = useState(() => cache.get(value) || null);
  const probe = useRef(null);
  useLayoutEffect(() => {
    if (cache.has(value)) {
      setGeo(cache.get(value));
      return;
    }
    const svg = probe.current?.querySelector("svg");
    if (!svg) return;
    const matrix = readMatrix(svg);
    const n = matrix.length;
    if (!n) return;
    const span = 2 * Math.floor((n * 0.3) / 2) + 1;
    const g = { path: buildPath(matrix, span), size: n, hole: span };
    cache.set(value, g);
    setGeo(g);
  }, [value]);
  const hidden = cache.has(value) ? null : (
    <div ref={probe} hidden aria-hidden="true">
      <QRCodeSVG value={value} level="H" marginSize={0} />
    </div>
  );
  return [geo, hidden];
}

export const QR_PAD = 2;

export default function SokiQr({ value, ink = ["#00352d", "#006491"], className, label }) {
  const [geo, hidden] = useQrGeometry(value);
  const id = `qr${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (!geo)
    return (
      <>
        {hidden}
        <svg viewBox="0 0 10 10" className={className} role="img" aria-label={label} />
      </>
    );
  const box = geo.size + QR_PAD * 2;
  const mid = box / 2;
  const cat = (geo.hole - 2) * 1.04;
  return (
    <>
      {hidden}
      <svg viewBox={`0 0 ${box} ${box}`} className={className} role="img" aria-label={label}>
        <defs>
          <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={ink[0]} />
            <stop offset="1" stopColor={ink[1]} />
          </linearGradient>
        </defs>
        <rect width={box} height={box} rx={box * 0.12} fill="#ffffff" />
        <g transform={`translate(${QR_PAD} ${QR_PAD})`}>
          <path d={geo.path} fill={`url(#${id})`} fillRule="evenodd" />
        </g>
        <image href="/brand/soki-mascot-bold.png" x={mid - cat / 2} y={mid - cat / 2} width={cat} height={cat} />
      </svg>
    </>
  );
}
