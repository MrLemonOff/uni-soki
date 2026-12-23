import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { Download, Plus, SquarePen, Trash2, Upload } from "lucide-react"
import { type ChangeEvent, useRef } from "react"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import type { QuizzValidated } from "@razzia/common/validators/quizz"
import AlertDialog from "@razzia/web/components/AlertDialog"
import { SkeletonRows } from "@razzia/web/components/Skeleton"
import {
  createQuizz,
  deleteQuizz,
  quizzKeys,
  quizzListQuery,
} from "@razzia/web/features/manager/queries"
import QuizzTile from "@razzia/web/features/studio/QuizzTile"
import { api, ApiError, unwrap } from "@razzia/web/lib/api"

const downloadJson = (data: unknown, filename: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")

  a.href = url
  a.download = filename
  a.click()

  URL.revokeObjectURL(url)
}

const iconButton =
  "grid size-10 place-items-center rounded-full text-on-card hover:bg-accent"

const QuizzesPanel = () => {
  const { data, isPending } = useQuery(quizzListQuery())
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { t } = useTranslation()

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: quizzKeys.all })

  const onError = (error: Error, fallback: string) => {
    toast.error(t(error instanceof ApiError ? error.key : fallback))
  }

  const { mutate: remove } = useMutation({
    mutationFn: deleteQuizz,
    onSuccess: () => {
      invalidate()
      toast.success(t("manager:quizz.deleted"))
    },
    onError: (error) => onError(error, "errors:quizz.failedToDelete"),
  })

  const { mutate: importQuizz } = useMutation({
    mutationFn: createQuizz,
    onSuccess: () => {
      invalidate()
      toast.success(t("quizz:quizzSaved"))
    },
    onError: (error) => onError(error, "errors:quizz.failedToSave"),
  })

  const handleExport = (id: string) => async () => {
    try {
      const { id: _id, ...quizz } = await unwrap(
        api.quizz[":id"].$get({ param: { id } }),
      )

      downloadJson(quizz, `${quizz.subject}.json`)
    } catch (error) {
      onError(error as Error, "errors:quizz.notFound")
    }
  }

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) {
      return
    }

    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        importQuizz(
          JSON.parse(event.target?.result as string) as QuizzValidated,
        )
      } catch {
        toast.error(t("manager:quizz.invalidFile"))
      }
    }

    reader.readAsText(file)
    e.target.value = ""
  }

  const list = data?.quizz ?? []

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-on-page">
            {t("manager:studio.libraryTitle")}
          </h2>
          <p className="text-muted-foreground">
            {t("manager:studio.libraryHint")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex h-11 items-center gap-2 rounded-full bg-chip px-5 font-semibold text-on-card hover:brightness-95"
        >
          <Upload className="size-5" />
          {t("manager:quizz.importShort")}
        </button>
        <button
          type="button"
          onClick={() => navigate({ to: "/manager/quizz" })}
          className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-bold text-on-primary hover:brightness-105"
        >
          <Plus className="size-5" />
          {t("manager:quizz.create")}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImport}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {isPending && <SkeletonRows count={4} className="h-24 rounded-3xl" />}

        {list.map((q, index) => (
          <div
            key={q.id}
            className="flex items-center gap-3 rounded-3xl bg-muted p-3 pe-2"
          >
            <QuizzTile index={index} count={q.questions} cover={q.cover} />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 font-bold text-on-page">{q.subject}</p>
              <p className="text-sm text-muted-foreground">
                {t("manager:quizz.questions", { count: q.questions })}
                {q.official ? ` · ${t("manager:quizz.official")}` : ""}
              </p>
            </div>
            <div className="flex shrink-0">
              {!q.official && (
                <button
                  type="button"
                  className={iconButton}
                  title={t("manager:quizz.edit")}
                  aria-label={t("manager:quizz.edit")}
                  onClick={() =>
                    navigate({
                      to: "/manager/quizz/$quizzId",
                      params: { quizzId: q.id },
                    })
                  }
                >
                  <SquarePen className="size-5" />
                </button>
              )}
              <button
                type="button"
                className={iconButton}
                title={t("manager:quizz.export")}
                aria-label={t("manager:quizz.export")}
                onClick={handleExport(q.id)}
              >
                <Download className="size-5" />
              </button>
              {!q.official && (
                <AlertDialog
                  trigger={
                    <button
                      type="button"
                      className="grid size-10 place-items-center rounded-full text-error transition-colors hover:bg-error hover:text-white"
                      title={t("manager:quizz.delete")}
                      aria-label={t("manager:quizz.delete")}
                    >
                      <Trash2 className="size-5" />
                    </button>
                  }
                  title={t("manager:quizz.delete")}
                  description={t("manager:quizz.deleteConfirm", {
                    name: q.subject,
                  })}
                  confirmLabel={t("common:delete")}
                  onConfirm={() => remove(q.id)}
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {!isPending && list.length === 0 && (
        <p className="m-auto text-center text-muted-foreground">
          {t("manager:quizz.none")}
        </p>
      )}
    </div>
  )
}

export default QuizzesPanel
