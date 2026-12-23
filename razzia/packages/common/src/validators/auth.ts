import z from "zod"
import { SESSION_ROLES } from "@razzia/common/constants"

export const usernameValidator = z
  .string()
  .trim()
  .min(1, "errors:auth.usernameTooShort")
  .max(24, "errors:auth.usernameTooLong")
  .refine(
    (value) => /[\p{L}\p{N}\p{S}\p{P}]/u.test(value),
    "errors:auth.usernameTooShort",
  )

export const inviteCodeValidator = z
  .string()
  .length(6, "errors:auth.invalidInviteCode")

export const avatarValidator = z
  .string()
  .regex(/^(d:\d{1,2}|u:[a-f0-9-]{36}-[a-f0-9]{12}\.(png|jpg|webp))$/u)

export const sessionClaimsValidator = z.object({
  sub: z.string().min(1),
  role: z.enum(SESSION_ROLES),
  name: z.string().optional(),
  avatar: avatarValidator.optional(),
  iat: z.number(),
  exp: z.number(),
})

export const joinTicketClaimsValidator = z.object({
  sub: z.string().min(1),
  gameId: z.string().min(1),
  username: usernameValidator.optional(),
  avatar: avatarValidator.optional(),
  iat: z.number(),
  exp: z.number(),
})

export const managerLoginValidator = z.object({
  password: z.string().min(1, "errors:manager.invalidPassword"),
})

export const sessionRequestValidator = z.object({
  token: z.string().optional(),
})
