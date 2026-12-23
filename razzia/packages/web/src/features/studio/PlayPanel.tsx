import { useMutation, useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import clsx from "clsx"
import { Check, Play, User } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import { STATUS } from "@razzia/common/types/game/status"
import { SkeletonRows } from "@razzia/web/components/Skeleton"
import { useManagerStore } from "@razzia/web/features/game/stores/manager"
import { createStatus } from "@razzia/web/features/game/utils/createStatus"
import {
  createGame,
  quizzListQuery,
} from "@razzia/web/features/manager/queries"
import QuizzTile from "@razzia/web/features/studio/QuizzTile"
import { ApiError } from "@razzia/web/lib/api"

const PlayPanel = ({ solo = false }: { solo?: boolean }) => {
  const { data, isPending } = useQuery(quizzListQuery())
  const { updateManager } = useManagerStore()
  const [selected, setSelected] = useState<string | null>(null)
  const navigate = useNavigate()
  const { t } = useTranslation()

  const { mutate: start, isPending: starting } = useMutation({
    mutationFn: createGame,
    onSuccess: ({ gameId, inviteCode }) => {
      updateManager({
        gameId,
        inviteCode,
        status: createStatus(STATUS.SHOW_ROOM, {
          text: "game:waitingForPlayers",
          inviteCode,
        }),
      })
      navigate({ to: "/party/manager/$gameId", params: { gameId } })
    },
    onError: (error) => {
      toast.error(
        t(error instanceof ApiError ? error.key : "errors:quizz.notFound"),
      )
    },
  })

  if (isPending) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <SkeletonRows count={4} className="h-28 rounded-3xl" />
      </div>
    )
  }

  const list = data?.quizz ?? []
  const current = list.find((q) => q.id === selected)

  if (!list.length) {
    return (
      <div className="m-auto text-center text-muted-foreground">
        <p className="text-lg font-semibold">{t("manager:quizz.notFound")}</p>
        <p>{t("manager:quizz.pleaseCreate")}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold text-on-page">
          {t(solo ? "manager:solo.pickTitle" : "manager:studio.pickTitle")}
        </h2>
        <p className="text-muted-foreground">
          {t(solo ? "manager:solo.pickHint" : "manager:studio.pickHint")}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((quizz, index) => (
          <button
            key={quizz.id}
            type="button"
            onClick={() => setSelected(selected === quizz.id ? null : quizz.id)}
            aria-pressed={selected === quizz.id}
            className={clsx(
              "relative flex items-center gap-4 rounded-3xl border-2 p-3 pe-5 text-start transition-colors",
              selected === quizz.id
                ? "border-primary bg-primary/10"
                : "border-transparent bg-muted hover:bg-accent",
            )}
          >
            <QuizzTile index={index} count={quizz.questions} cover={quizz.cover} />
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 block font-bold text-on-page">
                {quizz.subject}
              </span>
              <span className="block text-sm text-muted-foreground">
                {t("manager:quizz.questions", { count: quizz.questions })}
                {quizz.official ? ` · ${t("manager:quizz.official")}` : ""}
              </span>
            </span>
            <span
              className={clsx(
                "grid size-7 shrink-0 place-items-center rounded-full border-2",
                selected === quizz.id
                  ? "border-primary bg-primary text-on-primary"
                  : "border-accent-foreground/40",
              )}
            >
              {selected === quizz.id && <Check className="size-4" />}
            </span>
          </button>
        ))}
      </div>

      <div className="sticky bottom-0 mt-auto flex items-center gap-3 rounded-full bg-chip p-2 ps-5">
        <p className="min-w-0 flex-1 truncate font-semibold text-on-card">
          {current ? current.subject : t("manager:quizz.pleaseSelect")}
        </p>
        <button
          type="button"
          disabled={!current || starting}
          onClick={() => {
            if (!current) {
              return
            }

            if (solo) {
              navigate({ to: "/solo/$quizzId", params: { quizzId: current.id } })

              return
            }

            start(current.id)
          }}
          className="flex h-11 items-center gap-2 rounded-full bg-primary px-6 font-bold text-on-primary hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {solo ? <User className="size-5" /> : <Play className="size-5" />}
          {solo ? t("manager:solo.start") : t("manager:quizz.startGame")}
        </button>
      </div>
    </div>
  )
}

export const SoloPanel = () => <PlayPanel solo />

export default PlayPanel
