import { createFileRoute, Link, Outlet } from "@tanstack/react-router"
import { Presentation, User } from "lucide-react"
import { useTranslation } from "react-i18next"
import { z } from "zod"
import Background from "@razzia/web/components/Background"

const searchSchema = z.object({
  pin: z.coerce.string().optional(),
})

const AuthLayout = () => {
  const { t } = useTranslation()

  return (
    <Background>
      <Outlet />
      <Link
        to="/manager/config"
        className="z-10 mt-6 flex items-center gap-2 rounded-lg bg-chip px-4 py-2 font-semibold text-on-card hover:bg-accent"
      >
        <Presentation className="size-5" />
        {t("common:hostGame")}
      </Link>
      <Link
        to="/manager/config"
        search={{ tab: "solo" }}
        className="z-10 mt-3 flex items-center gap-2 rounded-lg bg-chip px-4 py-2 font-semibold text-on-card hover:bg-accent"
      >
        <User className="size-5" />
        {t("common:playSolo")}
      </Link>
    </Background>
  )
}

export const Route = createFileRoute("/(auth)")({
  component: AuthLayout,
  validateSearch: searchSchema,
})
