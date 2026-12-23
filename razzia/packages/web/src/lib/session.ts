import type {
  SessionClaims,
  SessionResponse,
  SessionRole,
} from "@razzia/common/types/auth"
import { SESSION_ROLES } from "@razzia/common/constants"
import { BASE } from "@razzia/web/lib/base"

const EXPIRY_SKEW_SECONDS = 30

let memoryToken: string | null = null

const decodeClaims = (token: string): SessionClaims | null => {
  try {
    const [, payload] = token.split(".")

    if (!payload) {
      return null
    }

    const binary = atob(payload.replace(/-/gu, "+").replace(/_/gu, "/"))
    const json = new TextDecoder().decode(
      Uint8Array.from(binary, (char) => char.charCodeAt(0)),
    )
    const claims = JSON.parse(json) as SessionClaims

    if (typeof claims.sub !== "string" || typeof claims.exp !== "number") {
      return null
    }

    return claims
  } catch {
    return null
  }
}

export const getToken = (): string | null => memoryToken

export const setToken = (token: string) => {
  memoryToken = token
}

export const clearToken = () => {
  memoryToken = null
}

const getClaims = (): SessionClaims | null => {
  const token = getToken()

  return token ? decodeClaims(token) : null
}

export const getClientId = (): string => getClaims()?.sub ?? ""

export const isExpired = (skew = EXPIRY_SKEW_SECONDS): boolean => {
  const claims = getClaims()

  if (!claims) {
    return true
  }

  return claims.exp - skew <= Math.floor(Date.now() / 1000)
}

export const getRole = (): SessionRole => {
  if (isExpired()) {
    return SESSION_ROLES.PLAYER
  }

  return getClaims()?.role ?? SESSION_ROLES.PLAYER
}

const requestSession = async () => {
  const response = await fetch(`${BASE}/api/auth/session`, {
    method: "POST",
    credentials: "same-origin",
  })

  if (!response.ok) {
    throw new Error("errors:auth.sessionFailed")
  }

  const session = (await response.json()) as SessionResponse

  setToken(session.token)

  return session
}

let inFlight: Promise<SessionResponse> | null = null

export const ensureSession = (): Promise<SessionResponse> => {
  const token = getToken()
  const claims = token ? decodeClaims(token) : null

  if (token && claims && !isExpired()) {
    return Promise.resolve({
      token,
      clientId: claims.sub,
      role: claims.role,
      name: claims.name,
      avatar: claims.avatar,
      expiresAt: claims.exp,
    })
  }

  inFlight ??= requestSession().finally(() => {
    inFlight = null
  })

  return inFlight
}

export const getName = (): string => getClaims()?.name ?? ""

export const getAvatar = (): string | undefined => getClaims()?.avatar
