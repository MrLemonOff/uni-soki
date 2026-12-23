import { QRCodeSVG } from "qrcode.react"
import { useId, useMemo } from "react"
import { renderToStaticMarkup } from "react-dom/server"

interface Props {
  value: string
  className?: string
  label?: string
}

const FINDER = 7

const readMatrix = (value: string): boolean[][] => {
  const markup = renderToStaticMarkup(
    <QRCodeSVG value={value} level="H" marginSize={0} />,
  )
  const size = Number(/viewBox="0 0 (\d+) \d+"/u.exec(markup)?.[1] ?? 0)
  const matrix = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  )

  for (const run of markup.matchAll(/M(\d+)[ ,](\d+)\s*h(\d+)/gu)) {
    const x = Number(run[1])
    const y = Number(run[2])
    const length = Number(run[3])

    for (let i = 0; i < length; i += 1) {
      matrix[y][x + i] = true
    }
  }

  return matrix
}

const inFinder = (x: number, y: number, size: number) =>
  (x < FINDER && y < FINDER) ||
  (x >= size - FINDER && y < FINDER) ||
  (x < FINDER && y >= size - FINDER)

const roundedRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`

const finderPath = (x: number, y: number) =>
  `${roundedRect(x, y, 7, 7, 2.4)}${roundedRect(x + 1, y + 1, 5, 5, 1.5)}${roundedRect(x + 2, y + 2, 3, 3, 1.1)}`

const buildPath = (matrix: boolean[][], span: number): string => {
  const size = matrix.length
  const mid = size / 2
  const at = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < size && y < size && matrix[y][x]
  const cleared = (x: number, y: number) =>
    Math.abs(x + 0.5 - mid) < span / 2 && Math.abs(y + 0.5 - mid) < span / 2
  const dark = (x: number, y: number) =>
    at(x, y) && !inFinder(x, y, size) && !cleared(x, y)
  const r = 0.5
  const parts: string[] = []

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (dark(x, y)) {
        const n = dark(x, y - 1)
        const e = dark(x + 1, y)
        const s = dark(x, y + 1)
        const w = dark(x - 1, y)
        const tl = !n && !w ? r : 0
        const tr = !n && !e ? r : 0
        const br = !s && !e ? r : 0
        const bl = !s && !w ? r : 0

        parts.push(
          `M${x + tl} ${y}H${x + 1 - tr}${tr ? `a${tr} ${tr} 0 0 1 ${tr} ${tr}` : ""}V${y + 1 - br}${br ? `a${br} ${br} 0 0 1 ${-br} ${br}` : ""}H${x + bl}${bl ? `a${bl} ${bl} 0 0 1 ${-bl} ${-bl}` : ""}V${y + tl}${tl ? `a${tl} ${tl} 0 0 1 ${tl} ${-tl}` : ""}z`,
        )
      } else if (!inFinder(x, y, size)) {
        const n = dark(x, y - 1)
        const e = dark(x + 1, y)
        const s = dark(x, y + 1)
        const w = dark(x - 1, y)

        if (n && w && dark(x - 1, y - 1)) {
          parts.push(`M${x} ${y}h${r}a${r} ${r} 0 0 0 ${-r} ${r}z`)
        }

        if (n && e && dark(x + 1, y - 1)) {
          parts.push(`M${x + 1} ${y}v${r}a${r} ${r} 0 0 0 ${-r} ${-r}z`)
        }

        if (s && w && dark(x - 1, y + 1)) {
          parts.push(`M${x} ${y + 1}v${-r}a${r} ${r} 0 0 0 ${r} ${r}z`)
        }

        if (s && e && dark(x + 1, y + 1)) {
          parts.push(`M${x + 1} ${y + 1}h${-r}a${r} ${r} 0 0 0 ${r} ${-r}z`)
        }
      }
    }
  }

  parts.push(
    finderPath(0, 0),
    finderPath(size - FINDER, 0),
    finderPath(0, size - FINDER),
  )

  return parts.join("")
}

const geometryCache = new Map<
  string,
  { path: string; size: number; hole: number }
>()

export const liquidGeometry = (value: string) => {
  const cached = geometryCache.get(value)

  if (cached) {
    return cached
  }

  const matrix = readMatrix(value)
  const n = matrix.length
  const span = 2 * Math.floor((n * 0.3) / 2) + 1
  const geometry = { path: buildPath(matrix, span), size: n, hole: span }

  geometryCache.set(value, geometry)

  return geometry
}

const LiquidQr = ({ value, className, label }: Props) => {
  const { path, size, hole } = useMemo(() => liquidGeometry(value), [value])
  const gradient = `qr-${useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const pad = 2
  const box = size + pad * 2
  const mid = box / 2
  const catSize = (hole - 2) * 1.04

  return (
    <svg
      viewBox={`0 0 ${box} ${box}`}
      className={className}
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#000000" />
          <stop offset="1" stopColor="#2e343b" />
        </linearGradient>
      </defs>
      <rect width={box} height={box} rx={box * 0.12} fill="#ffffff" />
      <g transform={`translate(${pad} ${pad})`}>
        <path d={path} fill={`url(#${gradient})`} fillRule="evenodd" />
      </g>
      <image
        href="/brand/soki-mascot-bold.png"
        x={mid - catSize / 2}
        y={mid - catSize / 2}
        width={catSize}
        height={catSize}
      />
    </svg>
  )
}

export default LiquidQr
