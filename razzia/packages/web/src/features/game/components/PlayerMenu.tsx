import { Ban, EllipsisVertical, UserMinus } from "lucide-react"
import { DropdownMenu } from "radix-ui"
import { useTranslation } from "react-i18next"

interface Props {
  name: string
  onKick: () => void
  onBan: () => void
}

const itemClass =
  "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-start font-semibold text-[#c25b5e] outline-none data-[highlighted]:bg-[#c25b5e]/15"

const PlayerMenu = ({ name, onKick, onBan }: Props) => {
  const { t } = useTranslation()

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={t("game:lobby.options", { name })}
          title={t("game:lobby.options", { name })}
          className="grid size-9 cursor-pointer place-items-center rounded-full bg-on-primary/15 hover:bg-on-primary/30 data-[state=open]:bg-on-primary/30"
        >
          <EllipsisVertical className="size-5" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-50 min-w-48 rounded-2xl bg-card p-1.5 text-on-card shadow-xl ring-1 ring-black/10"
        >
          <DropdownMenu.Item className={itemClass} onSelect={onKick}>
            <UserMinus className="size-5" />
            {t("game:lobby.kickShort")}
          </DropdownMenu.Item>
          <DropdownMenu.Item className={itemClass} onSelect={onBan}>
            <Ban className="size-5" />
            {t("game:lobby.banShort")}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

export default PlayerMenu
