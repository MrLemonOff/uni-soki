import { Trophy } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { ManagerStatusDataMap } from "@razzia/common/types/game/status"

interface Props {
  data: ManagerStatusDataMap["SHOW_REVEAL"]
}

const Reveal = ({ data: { subject } }: Props) => {
  const { t } = useTranslation()

  return (
    <section className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="grid size-28 place-items-center rounded-full bg-primary text-on-primary">
        <Trophy className="size-14" />
      </span>
      <h2 className="text-4xl font-bold text-on-page md:text-5xl">{subject}</h2>
      <p className="text-2xl font-bold text-on-page">{t("game:reveal.title")}</p>
      <p className="max-w-md text-lg text-on-page/80">{t("game:reveal.hint")}</p>
    </section>
  )
}

export default Reveal
