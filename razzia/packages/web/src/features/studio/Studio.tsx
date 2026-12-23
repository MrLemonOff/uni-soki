import { useQuery } from "@tanstack/react-query"
import { Link, useSearch } from "@tanstack/react-router"
import clsx from "clsx"
import { ChartColumn, Library, LogIn, Play, ShieldBan, User } from "lucide-react"
import { type ComponentType, useState } from "react"
import { useTranslation } from "react-i18next"
import BansPanel from "@razzia/web/features/studio/BansPanel"
import PlayPanel, { SoloPanel } from "@razzia/web/features/studio/PlayPanel"
import QuizzesPanel from "@razzia/web/features/studio/QuizzesPanel"
import ResultsPanel from "@razzia/web/features/studio/ResultsPanel"
import {
  bansListQuery,
  quizzListQuery,
  resultsListQuery,
} from "@razzia/web/features/manager/queries"

interface Section {
  key: string
  labelKey: string
  icon: ComponentType<{ className?: string }>
  panel: ComponentType
}

const sections: Section[] = [
  { key: "play", labelKey: "manager:tabs.play", icon: Play, panel: PlayPanel },
  { key: "solo", labelKey: "manager:tabs.solo", icon: User, panel: SoloPanel },
  {
    key: "quizz",
    labelKey: "manager:tabs.quizz",
    icon: Library,
    panel: QuizzesPanel,
  },
  {
    key: "results",
    labelKey: "manager:tabs.results",
    icon: ChartColumn,
    panel: ResultsPanel,
  },
  {
    key: "banned",
    labelKey: "manager:tabs.banned",
    icon: ShieldBan,
    panel: BansPanel,
  },
]

const Studio = () => {
  const search = useSearch({ from: "/manager/config" })
  const [active, setActive] = useState<string>(search.tab ?? "play")
  const { t } = useTranslation()
  const quizzList = useQuery(quizzListQuery())
  const results = useQuery(resultsListQuery())
  const bans = useQuery(bansListQuery())
  const Panel = sections.find((s) => s.key === active)?.panel ?? PlayPanel

  const counts: Record<string, number | undefined> = {
    quizz: quizzList.data?.quizz.length,
    results: results.data?.results.length,
    banned: bans.data?.bans.length,
  }

  return (
    <main className="z-10 mx-auto flex w-full max-w-5xl flex-col gap-6 px-1 sm:px-4">
      <header className="flex flex-wrap items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-3xl bg-primary text-on-primary"
        >
          <span
            className="size-11 bg-current"
            style={{
              WebkitMask:
                "url(/brand/soki-mascot.png) center / contain no-repeat",
              mask: "url(/brand/soki-mascot.png) center / contain no-repeat",
            }}
          />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold text-on-page">
            {t("manager:studio.title")}
          </h1>
          <p className="text-muted-foreground">{t("manager:studio.subtitle")}</p>
        </div>
        <Link
          to="/"
          className="flex h-11 items-center gap-2 rounded-full bg-chip px-5 font-semibold text-on-card hover:brightness-95"
        >
          <LogIn className="size-5" />
          {t("common:joinGame")}
        </Link>
      </header>

      <div className="grid gap-6 md:grid-cols-[13rem_1fr] md:items-start">
        <nav
          aria-label={t("manager:configurationsTitle")}
          className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0"
        >
          {sections.map(({ key, labelKey, icon: Icon }) => {
            const count = counts[key]

            return (
              <button
                key={key}
                type="button"
                onClick={() => setActive(key)}
                aria-current={active === key ? "page" : undefined}
                className={clsx(
                  "flex h-12 shrink-0 items-center gap-3 rounded-full px-5 font-semibold transition-colors",
                  active === key
                    ? "bg-primary text-on-primary"
                    : "bg-chip text-on-card hover:brightness-95",
                )}
              >
                <Icon className="size-5" />
                <span className="flex-1 text-start">{t(labelKey)}</span>
                {count !== undefined && count > 0 && (
                  <span
                    className={clsx(
                      "min-w-6 rounded-full px-2 text-center text-sm",
                      active === key ? "bg-on-primary/20" : "bg-card",
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <section className="flex min-h-[24rem] flex-col rounded-[28px] bg-card p-5 shadow-sm md:p-6">
          <Panel />
        </section>
      </div>
    </main>
  )
}

export default Studio
