import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath } from "url"
import { defineConfig } from "vite"
import packageJson from "../../package.json" with { type: "json" }

const webPort = Number(process.env.WEB_PORT) || 3002
const socketUrl = `http://localhost:${Number(process.env.SOCKET_PORT) || 3001}`

const serverOptions = {
  port: webPort,
  host: "127.0.0.1",
  proxy: {
    "/arena-app/ws": {
      target: socketUrl,
      ws: true,
      rewrite: (path: string) => path.replace(/^\/arena-app/u, ""),
    },
    "/arena-app/api": {
      target: socketUrl,
      rewrite: (path: string) => path.replace(/^\/arena-app/u, ""),
    },
    "/arena-app/media": {
      target: socketUrl,
      rewrite: (path: string) => path.replace(/^\/arena-app/u, ""),
    },
  },
}

export default defineConfig({
  base: "/arena-app/",
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  plugins: [
    tanstackRouter({
      target: "react",
      routeToken: "layout",
      routesDirectory: "./src/pages",
      generatedRouteTree: "./src/route.gen.ts",
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@razzia/web": fileURLToPath(new URL("./src", import.meta.url)),
      "@razzia/common": fileURLToPath(
        new URL("../common/src", import.meta.url),
      ),
      "@razzia/socket": fileURLToPath(
        new URL("../socket/src", import.meta.url),
      ),
    },
  },
  server: {
    ...serverOptions,
    fs: {
      allow: [
        fromHere("."),
        fromHere("../common/src"),
        fromHere("../../node_modules"),
      ],
    },
  },
  preview: serverOptions,
  build: {
    chunkSizeWarningLimit: 2000,
  },
})

function fromHere(relative: string) {
  return fileURLToPath(new URL(relative, import.meta.url))
}
