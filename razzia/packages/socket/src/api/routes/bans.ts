import { StatusCodes } from "http-status-codes"
import { apiFactory } from "@razzia/socket/api/factory"
import { requireManager } from "@razzia/socket/api/middleware"
import { listBans, removeBan } from "@razzia/socket/services/bans"

const routes = apiFactory
  .createApp()
  .use(requireManager)
  .get("/", (c) => c.json({ bans: listBans(c.get("claims").sub) }))
  .delete("/:clientId", (c) => {
    if (!removeBan(c.get("claims").sub, c.req.param("clientId"))) {
      return c.json({ error: "errors:bans.notFound" }, StatusCodes.NOT_FOUND)
    }

    return c.body(null, StatusCodes.NO_CONTENT)
  })

export const bans = routes
