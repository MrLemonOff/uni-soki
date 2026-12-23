import { createFileRoute, Outlet } from "@tanstack/react-router"
import { ensureSession } from "@razzia/web/lib/session"

export const Route = createFileRoute("/manager/quizz")({
  beforeLoad: async () => {
    await ensureSession()
  },
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
