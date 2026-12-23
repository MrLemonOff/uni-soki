import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import clsx from "clsx"
import { Trash2, User, Users } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import AlertDialog from "@razzia/web/components/AlertDialog"
import { SkeletonRows } from "@razzia/web/components/Skeleton"
import ResultModal from "@razzia/web/features/manager/components/ResultModal"
import {
  deleteResult,
  resultKeys,
  resultQuery,
  resultsListQuery,
} from "@razzia/web/features/manager/queries"
import { ApiError } from "@razzia/web/lib/api"

const formatDate = (iso: string) => {
  const d = new Date(iso)

  return `${d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })} · ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
}

const ResultsPanel = () => {
  const { data, isPending } = useQuery(resultsListQuery())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const { data: selectedResult } = useQuery({
    ...resultQuery(selectedId ?? ""),
    enabled: Boolean(selectedId),
  })

  const { mutate: remove } = useMutation({
    mutationFn: deleteResult,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resultKeys.all })
      toast.success(t("manager:result.deleted"))
    },
    onError: (error) => {
      toast.error(
        t(error instanceof ApiError ? error.key : "errors:result.notFound"),
      )
    },
  })

  const [section, setSection] = useState<"hosted" | "solo">("hosted")
  const all = data?.results ?? []
  const hostedCount = all.filter((r) => !r.solo).length
  const soloCount = all.length - hostedCount
  const results = all.filter((r) => (section === "solo") === Boolean(r.solo))

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold text-on-page">
          {t("manager:studio.resultsTitle")}
        </h2>
        <p className="text-muted-foreground">
          {t("manager:studio.resultsHint")}
        </p>
      </div>

      <div
        role="tablist"
        className="flex w-fit gap-1 rounded-full bg-muted p-1"
      >
        {(
          [
            ["hosted", Users, hostedCount],
            ["solo", User, soloCount],
          ] as const
        ).map(([key, Icon, count]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={section === key}
            onClick={() => setSection(key)}
            className={clsx(
              "flex h-10 items-center gap-2 rounded-full px-5 font-semibold transition-colors",
              section === key
                ? "bg-primary text-on-primary"
                : "text-on-card hover:bg-accent",
            )}
          >
            <Icon className="size-4" />
            {t(`manager:result.sections.${key}`)}
            <span
              className={clsx(
                "min-w-6 rounded-full px-2 text-center text-sm",
                section === key ? "bg-on-primary/20" : "bg-card",
              )}
            >
              {count}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {isPending && <SkeletonRows count={4} className="h-16 rounded-3xl" />}

        {results.map((r) => (
          <div
            key={r.id}
            className="flex items-center gap-2 rounded-3xl bg-muted p-2 ps-5"
          >
            <button
              type="button"
              className="min-w-0 flex-1 py-2 text-start"
              onClick={() => setSelectedId(r.id)}
            >
              <p className="truncate font-bold text-on-page">{r.subject}</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(r.date)}
              </p>
            </button>
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-chip px-3 py-1 text-sm font-semibold text-on-card">
              {r.solo ? <User className="size-4" /> : <Users className="size-4" />}
              {r.solo ? t("manager:result.soloLabel") : r.playerCount}
            </span>
            <AlertDialog
              trigger={
                <button
                  type="button"
                  className="grid size-10 shrink-0 place-items-center rounded-full text-error transition-colors hover:bg-error hover:text-white"
                  title={t("manager:result.delete")}
                  aria-label={t("manager:result.delete")}
                >
                  <Trash2 className="size-5" />
                </button>
              }
              title={t("manager:result.delete")}
              description={t("manager:result.deleteConfirm", {
                name: r.subject,
              })}
              confirmLabel={t("common:delete")}
              onConfirm={() => remove(r.id)}
            />
          </div>
        ))}
      </div>

      {!isPending && results.length === 0 && (
        <p className="m-auto max-w-sm text-center text-muted-foreground">
          {t(section === "solo" ? "manager:result.noneSolo" : "manager:result.none")}
        </p>
      )}

      {selectedId && selectedResult && (
        <ResultModal
          result={selectedResult}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}

export default ResultsPanel
