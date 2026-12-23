import { Hono } from "hono"
import { StatusCodes } from "http-status-codes"
import { SESSION_ROLES } from "@razzia/common/constants"
import {
  DEFAULT_BODY_LIMIT,
  limitBody,
} from "@razzia/socket/api/middleware"
import { avatarValidator } from "@razzia/common/validators/auth"
import { sokiUrl } from "@razzia/socket/env"
import { mintToken } from "@razzia/socket/services/auth"

interface SokiAvatar {
  type?: string
  id?: number
  file?: string
}

interface SokiUser {
  id: string
  displayName?: string
  avatar?: SokiAvatar | null
}

const encodeAvatar = (avatar?: SokiAvatar | null): string | undefined => {
  if (!avatar) {
    return undefined
  }

  if (avatar.type === "upload" && avatar.file) {
    return `u:${avatar.file}`
  }

  if (avatar.type === "default" || avatar.type === "cat") {
    return `d:${Number(avatar.id) || 1}`
  }

  return undefined
}

const safeAvatar = (avatar?: string): string | undefined =>
  avatar !== undefined && avatarValidator.safeParse(avatar).success
    ? avatar
    : undefined

const readSokiUser = async (cookie: string): Promise<SokiUser | null> => {
  try {
    const response = await fetch(`${sokiUrl}/api/auth/me`, {
      headers: { cookie },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    })

    if (!response.ok) {
      return null
    }

    const body = (await response.json()) as { user?: SokiUser | null }

    return body.user?.id ? body.user : null
  } catch {
    return null
  }
}

const routes = new Hono()
  .use(limitBody(DEFAULT_BODY_LIMIT))
  .post("/session", async (c) => {
    const cookie = c.req.header("cookie")
    const user = cookie ? await readSokiUser(cookie) : null

    if (!user) {
      return c.json(
        { error: "errors:auth.unauthorized" },
        StatusCodes.UNAUTHORIZED,
      )
    }

    return c.json(
      await mintToken(
        `soki-${user.id}`,
        SESSION_ROLES.MANAGER,
        user.displayName?.trim().slice(0, 24) || undefined,
        safeAvatar(encodeAvatar(user.avatar)),
      ),
    )
  })

export const auth = routes
