import { createFileRoute } from "@tanstack/react-router"
import { z } from "zod"
import Background from "@razzia/web/components/Background"
import Studio from "@razzia/web/features/studio/Studio"
import { ensureSession } from "@razzia/web/lib/session"

const ManagerConfigPage = () => (
  <Background>
    <Studio />
  </Background>
)

export const Route = createFileRoute("/manager/config")({
  beforeLoad: async () => {
    await ensureSession()
  },
  component: ManagerConfigPage,
  validateSearch: z.object({
    tab: z.enum(["play", "solo", "quizz", "results", "banned"]).optional(),
  }),
})
