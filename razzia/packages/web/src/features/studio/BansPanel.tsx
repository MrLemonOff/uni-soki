import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { UserCheck } from "lucide-react"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import Avatar from "@razzia/web/components/Avatar"
import { SkeletonRows } from "@razzia/web/components/Skeleton"
import {
  bansKeys,
  bansListQuery,
  unban,
} from "@razzia/web/features/manager/queries"
import { ApiError } from "@razzia/web/lib/api"

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })

const BansPanel = () => {
  const { data, isPending } = useQuery(bansListQuery())
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const { mutate: lift } = useMutation({
    mutationFn: unban,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bansKeys.all })
      toast.success(t("manager:banned.unbanned"))
    },
    onError: (error) => {
      toast.error(
        t(error instanceof ApiError ? error.key : "errors:bans.notFound"),
      )
    },
  })

  const bans = data?.bans ?? []

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold text-on-page">
          {t("manager:banned.title")}
        </h2>
        <p className="text-muted-foreground">{t("manager:banned.hint")}</p>
      </div>

      <div className="flex flex-col gap-2">
        {isPending && <SkeletonRows count={3} className="h-16 rounded-3xl" />}

        {bans.map((ban) => (
          <div
            key={ban.clientId}
            className="flex items-center gap-3 rounded-3xl bg-muted p-2 ps-3"
          >
            <Avatar avatar={ban.avatar} name={ban.name} size={44} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-on-page">{ban.name}</p>
              <p className="text-sm text-muted-foreground">
                {t("manager:banned.since", { date: formatDate(ban.at) })}
              </p>
            </div>
            <button
              type="button"
              onClick={() => lift(ban.clientId)}
              className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-bold text-on-primary hover:brightness-105"
            >
              <UserCheck className="size-5" />
              {t("manager:banned.unban")}
            </button>
          </div>
        ))}
      </div>

      {!isPending && bans.length === 0 && (
        <p className="m-auto max-w-sm text-center text-muted-foreground">
          {t("manager:banned.none")}
        </p>
      )}
    </div>
  )
}

export default BansPanel
