import clsx from "clsx"

const PALETTE = [
  ["#CFE8FA", "#0F3A57"],
  ["#CDEFE0", "#0E4A33"],
  ["#FFDCC7", "#6B2E0E"],
  ["#FFF0B8", "#5C4500"],
  ["#E3DBFA", "#34236B"],
  ["#FAD4DE", "#6B1A33"],
  ["#EFE3CF", "#4A3A1E"],
  ["#C8EDEE", "#0B4648"],
  ["#FFD0C8", "#6E1F14"],
  ["#D6E0FF", "#1F2F6E"],
  ["#DDE8CF", "#34451C"],
  ["#1E3A52", "#E6F2FB"],
  ["#2A2D34", "#F2F2F2"],
  ["#D4AF37", "#2A2000"],
]

interface Props {
  avatar?: string
  name?: string
  size?: number
  className?: string
}

const Avatar = ({ avatar, name = "", size = 40, className }: Props) => {
  const box = { width: size, height: size }
  const base =
    "inline-grid shrink-0 place-items-center overflow-hidden rounded-full select-none"

  if (avatar?.startsWith("u:")) {
    return (
      <span className={clsx(base, "bg-chip", className)} style={box}>
        <img
          src={`/api/avatars/${avatar.slice(2)}`}
          alt={name}
          draggable={false}
          className="size-full object-cover"
        />
      </span>
    )
  }

  if (avatar?.startsWith("d:")) {
    const index = (((Number(avatar.slice(2)) || 1) - 1) % PALETTE.length + PALETTE.length) % PALETTE.length
    const [bg, ink] = PALETTE[index]
    const logo = Math.round(size * 0.74)

    return (
      <span
        className={clsx(base, className)}
        style={{ ...box, background: bg, color: ink }}
        role="img"
        aria-label={name}
      >
        <span
          aria-hidden="true"
          className="translate-y-[4%] bg-current"
          style={{
            width: logo,
            height: logo,
            WebkitMask: "url(/brand/soki-mascot.png) center / contain no-repeat",
            mask: "url(/brand/soki-mascot.png) center / contain no-repeat",
          }}
        />
      </span>
    )
  }

  return (
    <span
      className={clsx(base, "bg-chip font-bold text-on-card", className)}
      style={{ ...box, fontSize: size * 0.42 }}
      aria-hidden="true"
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}

export default Avatar
