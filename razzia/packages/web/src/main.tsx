import "@fontsource-variable/rubik/wght.css"
import { RouterProvider, createRouter } from "@tanstack/react-router"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@razzia/web/i18n"
import "@razzia/web/index.css"
import Toaster from "@razzia/web/components/Toaster"
import { socketClient } from "@razzia/web/features/game/contexts/socket-context"
import { BASE } from "@razzia/web/lib/base"
import { startSokiSync } from "@razzia/web/lib/soki"
import { routeTree } from "@razzia/web/route.gen"

const router = createRouter({
  routeTree,
  basepath: BASE,
  context: { socket: socketClient },
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

const root = document.getElementById("root")

if (!root) {
  throw new Error("Root element not found")
}

startSokiSync()

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster />
  </StrictMode>,
)
