import { createFileRoute, useParams } from "@tanstack/react-router"
import SoloGame from "@razzia/web/features/solo/SoloGame"
import { ensureSession } from "@razzia/web/lib/session"

const SoloPage = () => {
  const { quizzId } = useParams({ from: "/solo/$quizzId" })

  return <SoloGame key={quizzId} quizzId={quizzId} />
}

export const Route = createFileRoute("/solo/$quizzId")({
  beforeLoad: async () => {
    await ensureSession()
  },
  component: SoloPage,
})
